import prisma from '../config/db.js';

interface ActivityInput {
    workHours: number;
    nightShiftsLast7d: number;
    consecutiveWorkingDays: number;
    patientEncounters: number;
    notesWritten: number;
    lastNoteTime?: string;
}

interface Baseline {
    avgWorkHours: number;
    avgNightShifts: number;
    avgPatientEncounters: number;
    avgNotesWritten: number;
}

interface BurnoutScoreResult {
    totalScore: number;
    band: string;
    overworkScore: number;
    loadScore: number;
    emotionScore: number;
    drivers: string; // JSON string for SQLite
}

export async function computeBaseline(doctorId: string): Promise<Baseline> {
    const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

    const activities = await prisma.doctorActivity.findMany({
        where: {
            doctorId,
            date: { gte: twoWeeksAgo }
        }
    });

    if (activities.length === 0) {
        // Default baseline
        return {
            avgWorkHours: 44,
            avgNightShifts: 2,
            avgPatientEncounters: 120,
            avgNotesWritten: 100
        };
    }

    return {
        avgWorkHours: activities.reduce((sum, a) => sum + a.workHours, 0) / activities.length,
        avgNightShifts: activities.reduce((sum, a) => sum + a.nightShiftsLast7d, 0) / activities.length,
        avgPatientEncounters: activities.reduce((sum, a) => sum + a.patientEncounters, 0) / activities.length,
        avgNotesWritten: activities.reduce((sum, a) => sum + a.notesWritten, 0) / activities.length
    };
}

export function computeBurnoutScore(
    activity: ActivityInput,
    baseline: Baseline,
    sentimentPolarity: number = 0
): BurnoutScoreResult {
    const drivers: string[] = [];

    // Overwork Score (0-40)
    let overworkScore = 0;

    if (activity.workHours > 1.25 * baseline.avgWorkHours) {
        overworkScore += 10;
        drivers.push('↑ Working hours significantly above your baseline');
    }

    if (activity.consecutiveWorkingDays >= 6) {
        overworkScore += 10;
        drivers.push('⚠ 6+ consecutive working days without break');
    }

    if (activity.nightShiftsLast7d > baseline.avgNightShifts + 1) {
        overworkScore += 10;
        drivers.push('↑ Elevated night shift count this week');
    }

    if (activity.lastNoteTime && activity.lastNoteTime > '22:00') {
        overworkScore += 5;
        drivers.push('📝 Late documentation detected');
    }

    if (activity.workHours > 1.5 * baseline.avgWorkHours) {
        overworkScore += 5;
    }

    overworkScore = Math.min(overworkScore, 40);

    // Load Score (0-30)
    let loadScore = 0;

    if (activity.patientEncounters > 1.3 * baseline.avgPatientEncounters) {
        loadScore += 10;
        drivers.push('↑ High patient encounter volume');
    }

    if (activity.notesWritten > 1.3 * baseline.avgNotesWritten) {
        loadScore += 10;
        drivers.push('📋 Documentation load above baseline');
    }

    if (activity.patientEncounters > 1.5 * baseline.avgPatientEncounters) {
        loadScore += 5;
    }

    if (activity.notesWritten > 1.5 * baseline.avgNotesWritten) {
        loadScore += 5;
    }

    loadScore = Math.min(loadScore, 30);

    // Emotion Score (0-30)
    // sentimentPolarity: -1 (negative) to 1 (positive)
    // Convert to score: negative sentiment -> high score
    const normalizedSentiment = (sentimentPolarity + 1) / 2; // 0 to 1
    const emotionScore = Math.round((1 - normalizedSentiment) * 30);

    if (sentimentPolarity < -0.3) {
        drivers.push('😓 Negative sentiment detected in recent check-ins');
    }

    // Total Score
    const totalScore = Math.min(overworkScore + loadScore + emotionScore, 100);

    // Band
    let band: string;
    if (totalScore < 40) {
        band = 'Low';
    } else if (totalScore < 70) {
        band = 'Medium';
    } else {
        band = 'High';
    }

    return {
        totalScore,
        band,
        overworkScore,
        loadScore,
        emotionScore,
        drivers: JSON.stringify(drivers)
    };
}

export function generateDrivers(score: BurnoutScoreResult): string[] {
    return JSON.parse(score.drivers);
}
