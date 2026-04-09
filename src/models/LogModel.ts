import db from '../database/database';

export interface Log {
  id?: number;
  usuario_id?: number | null;
  metodo: string;
  rota: string;
  resumo?: string;
  criado_em?: string
}

export function createLog(log: Log) {
  const stmt = db.prepare(`
    INSERT INTO logs 
    (usuario_id, metodo, rota, resumo)
    VALUES (?, ?, ?, ?)
  `);

  return stmt.run(
    log.usuario_id || null,
    log.metodo,
    log.rota,
    log.resumo || ""
  );
}

export function getRecentLogs() {
  const stmt = db.prepare(`
    SELECT l.*, u.nome as usuario_nome 
    FROM logs l
    LEFT JOIN usuario u ON l.usuario_id = u.id
    ORDER BY l.criado_em DESC
    LIMIT 100
  `);
  return stmt.all();
}