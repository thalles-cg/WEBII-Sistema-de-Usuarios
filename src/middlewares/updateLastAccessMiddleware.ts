import { Request, Response, NextFunction } from 'express';
import { updateLastAccess } from '../services/UserService';

export function updateLastAccessMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.session?.user) {
    updateLastAccess(req.session.user.id);
  }

  next();
}