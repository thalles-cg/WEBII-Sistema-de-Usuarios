import { Request, Response, NextFunction } from 'express';
import { createLog } from '../services/LogService';

export function logActions(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (req.method !== 'GET') {
    const userId = req.session.user?.id || null;
    const metodo = req.method;
    const rota = req.originalUrl;

    res.on('finish', () => {
      createLog({
        userId,
        metodo,
        rota,
        resumo: `Requisição ${metodo} em ${rota} - status ${res.statusCode}`
      }).catch((err) => {
        console.error(
          'Erro ao salvar log de auditoria:',
          err
        );
      });
    });
  }

  next();
}