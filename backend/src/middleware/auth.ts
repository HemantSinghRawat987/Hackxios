import { Request, Response, NextFunction } from 'express';
import { verifyToken, TokenPayload } from '../utils/jwt.js';
import prisma from '../config/db.js';

// Extend Express Request to include user
declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload & { id: string };
        }
    }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);

    if (!payload) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Attach user to request
    req.user = {
        id: payload.userId,
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
        name: payload.name
    };

    next();
}

// Role-based access control
export function requireRole(...roles: string[]) {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Authentication required' });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Access denied',
                message: `Required role: ${roles.join(' or ')}`
            });
        }

        next();
    };
}

// Audit logging middleware
export async function auditLog(
    action: string,
    resourceType?: string,
    resourceId?: string
) {
    return async (req: Request, res: Response, next: NextFunction) => {
        // Log after the request completes
        res.on('finish', async () => {
            try {
                await prisma.auditLog.create({
                    data: {
                        userId: req.user?.id,
                        action,
                        resourceType,
                        resourceId: resourceId || req.params.id,
                        details: JSON.stringify({
                            method: req.method,
                            path: req.path,
                            statusCode: res.statusCode
                        }),
                        ipAddress: req.ip
                    }
                });
            } catch (err) {
                console.error('Audit log error:', err);
            }
        });
        next();
    };
}
