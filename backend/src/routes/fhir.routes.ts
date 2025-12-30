import { Router, Request, Response } from 'express';
import prisma from '../config/db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

// Consent validation middleware
async function validateFhirConsent(req: Request, res: Response, next: Function) {
    const { patientId } = req.query;
    const requesterId = req.user!.id;

    if (!patientId) {
        return res.status(400).json({ error: 'patientId query parameter required' });
    }

    // Check for active consent
    const consent = await prisma.patientConsent.findFirst({
        where: {
            patientId: patientId.toString(),
            requesterId,
            status: 'ACTIVE',
            validUntil: { gte: new Date() }
        }
    });

    if (!consent) {
        // Log denied access
        await prisma.auditLog.create({
            data: {
                userId: requesterId,
                action: 'FHIR_ACCESS_DENIED',
                details: JSON.stringify({ patientId, reason: 'No valid consent' })
            }
        });

        return res.status(403).json({
            error: 'Access denied',
            message: 'No valid consent for this patient\'s data'
        });
    }

    // Attach consent to request for resource validation
    (req as any).consent = consent;
    next();
}

// GET /fhir/Patient/:id
router.get('/Patient/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        // For demo, just return a mock patient resource
        const patient = {
            resourceType: 'Patient',
            id,
            name: [{ family: 'Sharma', given: ['Pooja'] }],
            gender: 'female',
            birthDate: '1992-05-15',
            identifier: [{ system: 'ABHA', value: 'XX-XXXX-XXXX-XXXX' }]
        };

        await prisma.auditLog.create({
            data: {
                userId: req.user!.id,
                action: 'FHIR_PATIENT_READ',
                resourceType: 'Patient',
                resourceId: id
            }
        });

        res.json(patient);
    } catch (error) {
        console.error('Get patient error:', error);
        res.status(500).json({ error: 'Failed to get patient' });
    }
});

// GET /fhir/DiagnosticReport
router.get('/DiagnosticReport', validateFhirConsent, async (req: Request, res: Response) => {
    try {
        const { patientId } = req.query;
        const consent = (req as any).consent;

        // Get resources from database
        const resources = await prisma.fhirResource.findMany({
            where: {
                patientId: patientId!.toString(),
                resourceType: 'DiagnosticReport'
            }
        });

        // Filter by consented resources
        const consentedResources = resources.filter(r =>
            consent.resources.includes(`DiagnosticReport/${r.resourceId}`) ||
            consent.resources.includes(r.resourceId)
        );

        // Log access
        await prisma.auditLog.create({
            data: {
                userId: req.user!.id,
                action: 'FHIR_DIAGNOSTIC_REPORT_READ',
                resourceType: 'DiagnosticReport',
                details: JSON.stringify({
                    patientId,
                    consentId: consent.id,
                    resourceCount: consentedResources.length
                })
            }
        });

        res.json({
            resourceType: 'Bundle',
            type: 'searchset',
            total: consentedResources.length,
            entry: consentedResources.map(r => ({
                resource: {
                    resourceType: 'DiagnosticReport',
                    id: r.resourceId,
                    ...JSON.parse(r.data)
                }
            }))
        });
    } catch (error) {
        console.error('Get diagnostic reports error:', error);
        res.status(500).json({ error: 'Failed to get diagnostic reports' });
    }
});

// GET /fhir/MedicationRequest
router.get('/MedicationRequest', validateFhirConsent, async (req: Request, res: Response) => {
    try {
        const { patientId } = req.query;
        const consent = (req as any).consent;

        const resources = await prisma.fhirResource.findMany({
            where: {
                patientId: patientId!.toString(),
                resourceType: 'MedicationRequest'
            }
        });

        const consentedResources = resources.filter(r =>
            consent.resources.includes(`MedicationRequest/${r.resourceId}`) ||
            consent.resources.includes(r.resourceId)
        );

        await prisma.auditLog.create({
            data: {
                userId: req.user!.id,
                action: 'FHIR_MEDICATION_REQUEST_READ',
                resourceType: 'MedicationRequest',
                details: JSON.stringify({ patientId, consentId: consent.id })
            }
        });

        res.json({
            resourceType: 'Bundle',
            type: 'searchset',
            total: consentedResources.length,
            entry: consentedResources.map(r => ({
                resource: {
                    resourceType: 'MedicationRequest',
                    id: r.resourceId,
                    ...JSON.parse(r.data)
                }
            }))
        });
    } catch (error) {
        console.error('Get medication requests error:', error);
        res.status(500).json({ error: 'Failed to get medication requests' });
    }
});

// POST /fhir/transfer - Log a data transfer
router.post('/transfer', async (req: Request, res: Response) => {
    try {
        const { patientId, resourceType, resourceId, hiuName, status } = req.body;

        const transfer = await prisma.fhirTransfer.create({
            data: {
                patientId,
                hiuId: req.user!.id,
                hiuName: hiuName || req.user!.name,
                resourceType,
                resourceId,
                status: status || 'completed'
            }
        });

        await prisma.auditLog.create({
            data: {
                userId: req.user!.id,
                action: 'FHIR_TRANSFER_LOGGED',
                resourceType,
                resourceId,
                details: JSON.stringify({ patientId, hiuName })
            }
        });

        res.status(201).json(transfer);
    } catch (error) {
        console.error('Log transfer error:', error);
        res.status(500).json({ error: 'Failed to log transfer' });
    }
});

// GET /fhir/transfers - Get recent transfers (for admin)
router.get('/transfers', async (req: Request, res: Response) => {
    try {
        const { limit = 10 } = req.query;

        const transfers = await prisma.fhirTransfer.findMany({
            take: parseInt(limit.toString()),
            orderBy: { createdAt: 'desc' }
        });

        res.json(transfers);
    } catch (error) {
        console.error('Get transfers error:', error);
        res.status(500).json({ error: 'Failed to get transfers' });
    }
});

export default router;
