import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../config/db';

export interface AuthRequest extends Request {
  user?: {
    userId: number;
    email: string;
    role: string;
  };
}

export const authenticateAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Bearer token missing.'
    });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ success: false, message: 'Access denied. Bearer token missing.' });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as {
      userId: number;
      email: string;
      role: string;
    };

    if (!Number.isInteger(decoded.userId) || decoded.userId <= 0 || decoded.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'This account is not authorized for administration.' });
    }

    // Re-check the persisted admin account so deleted/demoted accounts lose access
    // immediately instead of retaining access until the JWT expires.
    const user = await prisma.adminUser.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, role: true }
    });

    if (!user || user.role !== 'ADMIN' || user.email.toLowerCase() !== decoded.email.toLowerCase()) {
      return res.status(403).json({ success: false, message: 'Admin access has been revoked. Please sign in again.' });
    }

    req.user = { userId: user.id, email: user.email, role: user.role };
    return next();
  } catch (error: any) {
    if (error?.name === 'JsonWebTokenError' || error?.name === 'TokenExpiredError' || error?.name === 'NotBeforeError') {
      return res.status(403).json({
        success: false,
        message: 'Invalid or expired token.'
      });
    }
    console.error('Admin authentication lookup failed:', error);
    return res.status(503).json({
      success: false,
      message: 'Admin authentication is temporarily unavailable.'
    });
  }
};
