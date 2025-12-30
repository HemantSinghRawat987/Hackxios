import { Router, Request, Response } from 'express';
import prisma from '../config/db.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = Router();

// All consent routes require authentication
router.use(authMiddleware);

// ==================== PATIENT CONSENTS ====================

// GET /consents/patient/:patientId - List patient's consents
router.get('/patient/:patientId', async (req: Request, res: Response) => {
    try {
        const { patientId } = req.params;
        const { status } = req.query;

        // Verify user is the patient or admin
        if (req.user!.id !== patientId && req.user!.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Access denied' });
        }

        const where: any = { patientId };
        if (status) {
            where.status = status.toString().toUpperCase();
        }

        const consents = await prisma.patientConsent.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            include: {
                requester: {
                    select: { id: true, name: true, role: true, hospitalId: true }
                }
            }
        });

        res.json(consents);
    } catch (error) {
        console.error('Get patient consents error:', error);
        res.status(500).json({ error: 'Failed to get consents' });
    }
});

// POST /consents/patient - Create consent request (from HIU)
router.post('/patient', async (req: Request, res: Response) => {
    try {
        const { patientId, resources, validUntil, purpose } = req.body;
        const requesterId = req.user!.id;

        if (!patientId || !resources || !validUntil || !purpose) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Get requester info
        const requester = await prisma.user.findUnique({
            where: { id: requesterId },
            select: { name: true, role: true }
        });

        const consent = await prisma.patientConsent.create({
            data: {
                patientId,
                requesterId,
                requesterName: requester?.name || 'Unknown',
                requesterType: requester?.role?.toLowerCase() || 'hospital',
                resources: JSON.stringify(resources),
                validUntil: new Date(validUntil),
                purpose,
                status: 'PENDING'
            }
        });

        // Log consent request
        await prisma.auditLog.create({
            data: {
                userId: requesterId,
                action: 'CONSENT_REQUESTED',
                resourceType: 'PatientConsent',
                resourceId: consent.id,
                details: JSON.stringify({ patientId, resources })
            }
        });

        res.status(201).json(consent);
    } catch (error) {
        console.error('Create consent error:', error);
        res.status(500).json({ error: 'Failed to create consent' });
    }
});

// POST /consents/patient/:id/approve - Approve consent
router.post('/patient/:id/approve', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { selectedResources, duration } = req.body;

        // Get consent
        const consent = await prisma.patientConsent.findUnique({ where: { id } });
        if (!consent) {
            return res.status(404).json({ error: 'Consent not found' });
        }

        // Verify user is the patient
        if (req.user!.id !== consent.patientId) {
            return res.status(403).json({ error: 'Only the patient can approve this consent' });
        }

        // Calculate new validUntil based on duration
        let validUntil = consent.validUntil;
        if (duration) {
            const now = new Date();
            const hours = parseInt(duration.replace('h', '')) || 24;
            validUntil = new Date(now.getTime() + hours * 60 * 60 * 1000);
        }

        // Update consent
        const updated = await prisma.patientConsent.update({
            where: { id },
            data: {
                status: 'ACTIVE',
                resources: selectedResources ? JSON.stringify(selectedResources) : consent.resources,
                validUntil,
                approvedAt: new Date()
            }
        });

        // Log approval
        await prisma.auditLog.create({
            data: {
                userId: req.user!.id,
                action: 'CONSENT_APPROVED',
                resourceType: 'PatientConsent',
                resourceId: id,
                details: JSON.stringify({ selectedResources, duration })
            }
        });

        res.json(updated);
    } catch (error) {
        console.error('Approve consent error:', error);
        res.status(500).json({ error: 'Failed to approve consent' });
    }
});

// POST /consents/patient/:id/deny - Deny consent
router.post('/patient/:id/deny', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const consent = await prisma.patientConsent.findUnique({ where: { id } });
        if (!consent) {
            return res.status(404).json({ error: 'Consent not found' });
        }

        if (req.user!.id !== consent.patientId) {
            return res.status(403).json({ error: 'Only the patient can deny this consent' });
        }

        const updated = await prisma.patientConsent.update({
            where: { id },
            data: { status: 'DENIED' }
        });

        await prisma.auditLog.create({
            data: {
                userId: req.user!.id,
                action: 'CONSENT_DENIED',
                resourceType: 'PatientConsent',
                resourceId: id
            }
        });

        res.json(updated);
    } catch (error) {
        console.error('Deny consent error:', error);
        res.status(500).json({ error: 'Failed to deny consent' });
    }
});

// POST /consents/patient/:id/revoke - Revoke active consent
router.post('/patient/:id/revoke', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const consent = await prisma.patientConsent.findUnique({ where: { id } });
        if (!consent) {
            return res.status(404).json({ error: 'Consent not found' });
        }

        if (req.user!.id !== consent.patientId) {
            return res.status(403).json({ error: 'Only the patient can revoke this consent' });
        }

        const updated = await prisma.patientConsent.update({
            where: { id },
            data: {
                status: 'REVOKED',
                revokedAt: new Date()
            }
        });

        await prisma.auditLog.create({
            data: {
                userId: req.user!.id,
                action: 'CONSENT_REVOKED',
                resourceType: 'PatientConsent',
                resourceId: id
            }
        });

        res.json(updated);
    } catch (error) {
        console.error('Revoke consent error:', error);
        res.status(500).json({ error: 'Failed to revoke consent' });
    }
});

// ==================== DOCTOR CONSENTS ====================

// GET /consents/doctor/:doctorId - Get doctor's consent settings
router.get('/doctor/:doctorId', async (req: Request, res: Response) => {
    try {
        const { doctorId } = req.params;

        // Verify user is the doctor
        if (req.user!.id !== doctorId && req.user!.role !== 'ADMIN') {
            return res.status(403).json({ error: 'Access denied' });
        }

        const consents = await prisma.doctorConsent.findMany({
            where: { doctorId },
            orderBy: { createdAt: 'desc' }
        });

        res.json(consents);
    } catch (error) {
        console.error('Get doctor consents error:', error);
        res.status(500).json({ error: 'Failed to get consents' });
    }
});

// POST /consents/doctor - Create/update doctor consent
router.post('/doctor', requireRole('DOCTOR'), async (req: Request, res: Response) => {
    try {
        const { consentType, shareWith, granularity, isEnabled, validUntil } = req.body;
        const doctorId = req.user!.id;

        // Check if consent exists
        const existing = await prisma.doctorConsent.findFirst({
            where: { doctorId, consentType }
        });

        let consent;
        if (existing) {
            consent = await prisma.doctorConsent.update({
                where: { id: existing.id },
                data: { isEnabled, validUntil: new Date(validUntil) }
            });
        } else {
            consent = await prisma.doctorConsent.create({
                data: {
                    doctorId,
                    consentType,
                    shareWith: shareWith || 'department',
                    granularity: granularity || 'department_level',
                    isEnabled: isEnabled ?? true,
                    validUntil: new Date(validUntil || Date.now() + 30 * 24 * 60 * 60 * 1000)
                }
            });
        }

        await prisma.auditLog.create({
            data: {
                userId: doctorId,
                action: existing ? 'DOCTOR_CONSENT_UPDATED' : 'DOCTOR_CONSENT_CREATED',
                resourceType: 'DoctorConsent',
                resourceId: consent.id,
                details: JSON.stringify({ consentType, isEnabled })
            }
        });

        res.json(consent);
    } catch (error) {
        console.error('Create doctor consent error:', error);
        res.status(500).json({ error: 'Failed to create consent' });
    }
});

// PUT /consents/doctor/:id - Toggle consent
router.put('/doctor/:id', requireRole('DOCTOR'), async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { isEnabled } = req.body;

        const consent = await prisma.doctorConsent.findUnique({ where: { id } });
        if (!consent) {
            return res.status(404).json({ error: 'Consent not found' });
        }

        if (consent.doctorId !== req.user!.id) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const updated = await prisma.doctorConsent.update({
            where: { id },
            data: { isEnabled }
        });

        await prisma.auditLog.create({
            data: {
                userId: req.user!.id,
                action: 'DOCTOR_CONSENT_TOGGLED',
                resourceType: 'DoctorConsent',
                resourceId: id,
                details: JSON.stringify({ isEnabled })
            }
        });

        res.json(updated);
    } catch (error) {
        console.error('Toggle consent error:', error);
        res.status(500).json({ error: 'Failed to toggle consent' });
    }
});

export default router;
