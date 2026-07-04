import { Request, Response, NextFunction } from 'express';
import { updateLastAccess } from '../services/UserService';

export async function updateLastAccessMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  if (req.session?.user) {
    try {
      await updateLastAccess(req.session.user.id);
    } catch (err) {
      console.error(
        'Erro ao atualizar último acesso:',
        err
      );
    }
  }

  next();
}