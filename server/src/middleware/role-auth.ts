import { Request, Response, NextFunction } from 'express';

// Middleware to check if user has admin role
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }

    next();
  } catch (error) {
    return res.status(403).json({ error: 'Access denied' });
  }
};

// Middleware to check if user has either admin or user role
export const requireUser = (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (req.user.role !== 'admin' && req.user.role !== 'user') {
      return res.status(403).json({ error: 'Access denied. User privileges required.' });
    }

    next();
  } catch (error) {
    return res.status(403).json({ error: 'Access denied' });
  }
};
