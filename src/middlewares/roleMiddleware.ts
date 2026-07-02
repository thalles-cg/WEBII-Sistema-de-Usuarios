import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError';

export function isAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  if (req.session.user?.perfil !== 'admin') {
    return next(
      new AppError(
        'Acesso negado: apenas administradores',
        403
      )
    );
  }

  next();
}

export function isVendedor(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  if (
    req.session.user?.perfil !== 'vendedor' &&
    req.session.user?.perfil !== 'admin'
  ) {
    return next(
      new AppError(
        'Acesso negado: apenas vendedores',
        403
      )
    );
  }

  next();
}

export function isComprador(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  if (req.session.user?.perfil !== 'comprador') {
    return next(
      new AppError(
        'Acesso negado: apenas compradores',
        403
      )
    );
  }

  next();
}