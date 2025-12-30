import { Router, Request, Response } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import prisma from '../config/db.js';
import crypto from 'crypto';

const router = Router();

router.use(authMiddleware);

// POST /zkp/prove - Generate mock ZKP proof
router.post('/prove', async (req: Request, res: Response) => {
    try {
        const { statement, input } = req.body;

        if (!statement) {
            return res.status(400).json({ error: 'Statement required' });
        }

        // Mock proof generation
        const proofId = `proof_${crypto.randomBytes(8).toString('hex')}`;

        // Simulate verification based on statement
        let publicSignals: Record<string, boolean> = {};
        let verified = false;

        switch (statement) {
            case 'age>18':
                // Mock: assume valid if input provided
                publicSignals = { ageOver18: true };
                verified = true;
                break;

            case 'isRegisteredDoctor':
                // Check if user is actually a doctor
                const user = await prisma.user.findUnique({
                    where: { id: req.user!.id }
                });
                publicSignals = { isRegisteredDoctor: user?.role === 'DOCTOR' };
                verified = user?.role === 'DOCTOR';
                break;

            case 'isActivePatient':
                publicSignals = { isActivePatient: true };
                verified = true;
                break;

            default:
                publicSignals = { [statement]: true };
                verified = true;
        }

        // Generate mock proof blob
        const proofData = {
            statement,
            timestamp: Date.now(),
            userId: req.user!.id,
            verified
        };
        const proof = Buffer.from(JSON.stringify(proofData)).toString('base64');

        // Log proof generation
        await prisma.auditLog.create({
            data: {
                userId: req.user!.id,
                action: 'ZKP_PROOF_GENERATED',
                details: JSON.stringify({ statement, proofId, verified })
            }
        });

        res.json({
            proofId,
            proof,
            publicSignals,
            verified,
            message: verified
                ? 'Proof generated successfully. No PII was exposed.'
                : 'Proof generation failed - condition not met'
        });
    } catch (error) {
        console.error('ZKP prove error:', error);
        res.status(500).json({ error: 'Failed to generate proof' });
    }
});

// POST /zkp/verify - Verify mock ZKP proof
router.post('/verify', async (req: Request, res: Response) => {
    try {
        const { proof, statement } = req.body;

        if (!proof || !statement) {
            return res.status(400).json({ error: 'Proof and statement required' });
        }

        // Decode and verify mock proof
        try {
            const proofData = JSON.parse(Buffer.from(proof, 'base64').toString());

            // Verify statement matches
            if (proofData.statement !== statement) {
                return res.json({
                    valid: false,
                    message: 'Statement mismatch'
                });
            }

            // Check if proof is not too old (24 hours)
            const proofAge = Date.now() - proofData.timestamp;
            if (proofAge > 24 * 60 * 60 * 1000) {
                return res.json({
                    valid: false,
                    message: 'Proof expired'
                });
            }

            // Log verification
            await prisma.auditLog.create({
                data: {
                    userId: req.user!.id,
                    action: 'ZKP_PROOF_VERIFIED',
                    details: JSON.stringify({ statement, valid: proofData.verified })
                }
            });

            res.json({
                valid: proofData.verified,
                statement,
                message: proofData.verified
                    ? 'Proof verified successfully. Claim is valid.'
                    : 'Proof verification failed'
            });
        } catch {
            res.json({
                valid: false,
                message: 'Invalid proof format'
            });
        }
    } catch (error) {
        console.error('ZKP verify error:', error);
        res.status(500).json({ error: 'Failed to verify proof' });
    }
});

// GET /zkp/statements - List available ZKP statements
router.get('/statements', (req: Request, res: Response) => {
    res.json({
        statements: [
            {
                id: 'age>18',
                description: 'Prove age is over 18 without revealing exact age',
                requiredInput: 'Aadhaar-linked age proof'
            },
            {
                id: 'isRegisteredDoctor',
                description: 'Prove valid medical registration without exposing NMC details',
                requiredInput: 'NMC registration number'
            },
            {
                id: 'isActivePatient',
                description: 'Prove patient status without exposing health ID',
                requiredInput: 'ABHA ID'
            }
        ],
        note: 'This is a demo implementation. Production would use Anon Aadhaar or similar ZKP circuits.'
    });
});

export default router;
