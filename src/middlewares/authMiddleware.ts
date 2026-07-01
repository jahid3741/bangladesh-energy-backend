import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '@clerk/backend';
import { env } from '../config/env';
import { User } from '../models/userModel';
import { UnauthorizedError, ForbiddenError } from '../errors/appError';
import { logger } from '../helpers/logger';

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return next();
    }

    try {
      const decoded = await verifyToken(token, {
        secretKey: env.CLERK_SECRET_KEY,
      });

      const user = await User.findOne({ clerkId: decoded.sub });
      if (user) {
        req.user = user;
      }
    } catch (jwtError) {
      logger.warn(`Failed to verify Clerk JWT token: ${jwtError}`);
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const requireAuth = (req: Request, _res: Response, next: NextFunction): void => {
  if (!req.user) {
    throw new UnauthorizedError('Authentication required');
  }
  next();
};

export const requireRole = (role: 'user' | 'manager' | 'admin') => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    const roleHierarchy: Record<string, number> = {
      user: 1,
      manager: 2,
      admin: 3,
    };

    const userLevel = roleHierarchy[req.user.role] || 0;
    const requiredLevel = roleHierarchy[role] || 0;

    if (userLevel < requiredLevel) {
      throw new ForbiddenError('Access denied: Insufficient permissions');
    }

    next();
  };
};
