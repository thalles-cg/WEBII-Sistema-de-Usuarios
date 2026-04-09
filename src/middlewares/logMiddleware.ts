import { Request, Response, NextFunction } from 'express';
import { createLog } from '../models/LogModel';

export function logActions(req: Request, res: Response, next: NextFunction) {
  if (req.method !== 'GET') {

    const usuario_id = req.session.user?.id || null;
    const metodo = req.method;
    const rota = req.originalUrl;

    res.on('finish', () => {
      try {
        createLog({
          usuario_id,
          metodo,
          rota,
          resumo: `Requisição ${metodo} em ${rota} - status ${res.statusCode}`
        });
      } catch (err) {
        console.error('Erro ao salvar log de auditoria:', err);
      }
    });
  }

  next();
}