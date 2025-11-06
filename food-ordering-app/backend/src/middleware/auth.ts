import jwt from 'jsonwebtoken';
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, JwtPayload } from '../types';
import { UserModel } from '../models/User';
import { ApiResponseUtil } from '../utils/apiResponse';

export const authenticateToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      ApiResponseUtil.unauthorized(res, 'Access token required');
      return;
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET not configured');
    }

    const decoded = jwt.verify(token, jwtSecret) as JwtPayload;
    
    // Get user from database to ensure they still exist
    const user = await UserModel.findById(decoded.userId);
    if (!user) {
      ApiResponseUtil.unauthorized(res, 'User not found');
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      googleId: user.google_id,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      ApiResponseUtil.unauthorized(res, 'Invalid token');
    } else if (error instanceof jwt.TokenExpiredError) {
      ApiResponseUtil.unauthorized(res, 'Token expired');
    } else {
      console.error('Auth middleware error:', error);
      ApiResponseUtil.internalError(res, 'Authentication error');
    }
  }
};

export const optionalAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      next();
      return;
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      next();
      return;
    }

    const decoded = jwt.verify(token, jwtSecret) as JwtPayload;
    const user = await UserModel.findById(decoded.userId);
    
    if (user) {
      req.user = {
        id: user.id,
        email: user.email,
        name: user.name,
        googleId: user.google_id,
      };
    }

    next();
  } catch (error) {
    // For optional auth, we don't return errors, just continue without user
    next();
  }
};