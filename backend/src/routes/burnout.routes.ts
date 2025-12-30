import { Router, Request, Response } from 'express';
import prisma from '../config/db.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import { computeBurnoutScore, computeBaseline, generateDrivers } from '../services/burnout.service.js';

const router = Router();

router.use(authMiddleware);

// ==================== ACTIVITY INGESTION ====================

// POST /activity/doctor - Log daily activity
router.post('/doctor', requireRole('DOCTOR', 'ADMIN'), async (req: Request, res: Response) => {
    try {
        const {
            doctorId,
            date,
            workHours,
            nightShiftsLast7d,
            consecutiveWorkingDays,
            patientEncounters,
            notesWritten,
            lastNoteTime
        } = req.body;

        const targetDoctorId = doctorId || req.user!.id;
        const activityDate = new Date(date || new Date().toISOString().split('T')[0]);

        // Upsert activity
        const activity = await prisma.doctorActivity.upsert({
            where: {
                doctorId_date: {
                    doctorId: targetDoctorId,
                    date: activityDate
                }
            },
            update: {
                workHours,
                nightShiftsLast7d,
                consecutiveWorkingDays,
                patientEncounters,
                notesWritten,
                lastNoteTime
            },
            create: {
                doctorId: targetDoctorId,
                date: activityDate,
                workHours,
                nightShiftsLast7d,
                consecutiveWorkingDays,
                patientEncounters,
                notesWritten,
                lastNoteTime
            }
        });

        // Compute and store burnout score
        const baseline = await computeBaseline(targetDoctorId);
        const recentCheckins = await prisma.doctorCheckin.findMany({
            where: {
                doctorId: targetDoctorId,
                timestamp: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
            },
            orderBy: { timestamp: 'desc' },
            take: 5
        });

        const avgSentiment = recentCheckins.length > 0
            ? recentCheckins.reduce((sum, c) => sum + (c.sentimentScore || 0), 0) / recentCheckins.length
            : 0;

        const score = computeBurnoutScore({
            workHours,
            nightShiftsLast7d,
            consecutiveWorkingDays,
            patientEncounters,
            notesWritten,
            lastNoteTime
        }, baseline, avgSentiment);

        await prisma.burnoutScore.upsert({
            where: {
                doctorId_date: {
                    doctorId: targetDoctorId,
                    date: activityDate
                }
            },
            update: { ...score },
            create: {
                doctorId: targetDoctorId,
                date: activityDate,
                ...score
            }
        });

        await prisma.auditLog.create({
            data: {
                userId: req.user!.id,
                action: 'ACTIVITY_LOGGED',
                resourceType: 'DoctorActivity',
                resourceId: activity.id
            }
        });

        res.status(201).json({ activity, burnoutScore: score });
    } catch (error) {
        console.error('Log activity error:', error);
        res.status(500).json({ error: 'Failed to log activity' });
    }
});

// POST /activity/doctor/checkins - Submit text check-in
router.post('/doctor/checkins', requireRole('DOCTOR'), async (req: Request, res: Response) => {
    try {
        const { text, mood, timestamp } = req.body;
        const doctorId = req.user!.id;

        if (!text) {
            return res.status(400).json({ error: 'Check-in text required' });
        }

        // Simple sentiment analysis (can be replaced with Gemini API)
        const sentimentResult = await analyzeSentiment(text, mood);

        const checkin = await prisma.doctorCheckin.create({
            data: {
                doctorId,
                timestamp: new Date(timestamp || Date.now()),
                text,
                mood,
                sentimentScore: sentimentResult.polarity,
                sentiment: sentimentResult.sentiment,
                keywords: JSON.stringify(sentimentResult.keywords),
                emotionTags: JSON.stringify(sentimentResult.emotionTags)
            }
        });

        await prisma.auditLog.create({
            data: {
                userId: doctorId,
                action: 'CHECKIN_SUBMITTED',
                resourceType: 'DoctorCheckin',
                resourceId: checkin.id
            }
        });

        res.status(201).json(checkin);
    } catch (error) {
        console.error('Submit checkin error:', error);
        res.status(500).json({ error: 'Failed to submit check-in' });
    }
});

// ==================== BURNOUT SCORE RETRIEVAL ====================

// GET /burnout/score/:doctorId - Get doctor's current score
router.get('/score/:doctorId', async (req: Request, res: Response) => {
    try {
        const { doctorId } = req.params;

        // Verify access
        if (req.user!.id !== doctorId && req.user!.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Access denied' });
        }

        // Get latest score
        const latestScore = await prisma.burnoutScore.findFirst({
            where: { doctorId },
            orderBy: { date: 'desc' }
        });

        // Get history (last 30 days)
        const history = await prisma.burnoutScore.findMany({
            where: {
                doctorId,
                date: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
            },
            orderBy: { date: 'asc' },
            select: { date: true, totalScore: true, band: true }
        });

        if (!latestScore) {
            return res.json({
                doctorId,
                currentScore: 0,
                band: 'Low',
                drivers: [],
                breakdown: { overworkScore: 0, loadScore: 0, emotionScore: 0 },
                history: []
            });
        }

        res.json({
            doctorId,
            currentScore: latestScore.totalScore,
            band: latestScore.band,
            drivers: JSON.parse(latestScore.drivers || '[]'),
            breakdown: {
                overworkScore: latestScore.overworkScore,
                loadScore: latestScore.loadScore,
                emotionScore: latestScore.emotionScore
            },
            history: history.map(h => ({
                date: h.date.toISOString().split('T')[0],
                score: h.totalScore
            }))
        });
    } catch (error) {
        console.error('Get burnout score error:', error);
        res.status(500).json({ error: 'Failed to get burnout score' });
    }
});

// GET /burnout/department/:deptId - Get department aggregates (admin only)
router.get('/department/:deptId', requireRole('ADMIN'), async (req: Request, res: Response) => {
    try {
        const { deptId } = req.params;

        // Get all doctors in department who have consented
        const consentedDoctors = await prisma.user.findMany({
            where: {
                role: 'DOCTOR',
                department: deptId,
                doctorConsents: {
                    some: {
                        consentType: 'aggregate_risk',
                        isEnabled: true,
                        validUntil: { gte: new Date() }
                    }
                }
            },
            select: { id: true }
        });

        const doctorIds = consentedDoctors.map(d => d.id);

        // Get latest scores for each doctor
        const scores = await prisma.burnoutScore.findMany({
            where: {
                doctorId: { in: doctorIds },
                date: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
            },
            orderBy: { date: 'desc' },
            distinct: ['doctorId']
        });

        // Aggregate by band
        const summary = {
            low: scores.filter(s => s.band === 'Low').length,
            medium: scores.filter(s => s.band === 'Medium').length,
            high: scores.filter(s => s.band === 'High').length
        };

        // Generate recommendations
        const recommendations: string[] = [];
        if (summary.high > 0) {
            recommendations.push(`${summary.high} staff in high-risk category - consider immediate intervention`);
            recommendations.push('Review night shift allocation for high-risk individuals');
        }
        if (summary.medium > 2) {
            recommendations.push('Multiple staff showing medium risk - monitor closely');
        }
        if (summary.high + summary.medium > summary.low) {
            recommendations.push('Department overall stress is elevated - consider workload redistribution');
        }

        await prisma.auditLog.create({
            data: {
                userId: req.user!.id,
                action: 'DEPARTMENT_BURNOUT_VIEWED',
                details: JSON.stringify({ deptId, summary })
            }
        });

        res.json({
            departmentId: deptId,
            totalConsented: doctorIds.length,
            summary,
            recommendations
        });
    } catch (error) {
        console.error('Get department burnout error:', error);
        res.status(500).json({ error: 'Failed to get department burnout' });
    }
});

// GET /burnout/history/:doctorId - Get extended history
router.get('/history/:doctorId', async (req: Request, res: Response) => {
    try {
        const { doctorId } = req.params;
        const { days = 30 } = req.query;

        if (req.user!.id !== doctorId && req.user!.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Access denied' });
        }

        const history = await prisma.burnoutScore.findMany({
            where: {
                doctorId,
                date: { gte: new Date(Date.now() - parseInt(days.toString()) * 24 * 60 * 60 * 1000) }
            },
            orderBy: { date: 'asc' }
        });

        res.json(history);
    } catch (error) {
        console.error('Get history error:', error);
        res.status(500).json({ error: 'Failed to get history' });
    }
});

// Simple sentiment analysis (fallback)
async function analyzeSentiment(text: string, mood?: string): Promise<{
    polarity: number;
    sentiment: string;
    keywords: string[];
    emotionTags: string[];
}> {
    const negativeWords = ['tired', 'exhausted', 'overwhelmed', 'stressed', 'burned', 'drained', 'frustrated'];
    const positiveWords = ['good', 'great', 'excellent', 'happy', 'relaxed', 'productive'];

    const words = text.toLowerCase().split(/\s+/);
    let positiveCount = 0;
    let negativeCount = 0;
    const keywords: string[] = [];
    const emotionTags: string[] = [];

    words.forEach(word => {
        if (negativeWords.some(nw => word.includes(nw))) {
            negativeCount++;
            keywords.push(word);
        }
        if (positiveWords.some(pw => word.includes(pw))) {
            positiveCount++;
        }
    });

    // Detect emotions
    if (text.match(/stress|pressure/i)) emotionTags.push('stress');
    if (text.match(/tired|exhaust|fatigue/i)) emotionTags.push('fatigue');
    if (text.match(/frustrat|angry/i)) emotionTags.push('frustration');
    if (text.match(/anxious|worry/i)) emotionTags.push('anxiety');

    let polarity = 0;
    if (positiveCount + negativeCount > 0) {
        polarity = (positiveCount - negativeCount) / (positiveCount + negativeCount);
    }

    // Adjust based on mood
    if (mood === 'bad') polarity = Math.min(polarity - 0.3, -0.2);
    if (mood === 'good') polarity = Math.max(polarity + 0.3, 0.2);

    const sentiment = polarity > 0.2 ? 'Positive' : polarity < -0.2 ? 'Negative' : 'Neutral';

    return { polarity, sentiment, keywords, emotionTags };
}

export default router;
