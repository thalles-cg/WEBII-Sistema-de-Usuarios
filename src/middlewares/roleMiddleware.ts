import { Request, Response, NextFunction } from 'express';

export function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.session.user?.perfil !== 'admin') {
    return res.status(403).send('Acesso negado: apenas administradores');
  }

  next();
}

export function isVendedor(req: Request, res: Response, next: NextFunction) {
  if (req.session.user?.perfil !== 'vendedor') {
    return res.status(403).send('Acesso negado: apenas vendedores');
  }

  next();
}

export function isComprador(req: Request, res: Response, next: NextFunction) {
  if (req.session.user?.perfil !== 'comprador') {
    return res.status(403).send('Acesso negado: apenas compradores');
  }

  next();
}