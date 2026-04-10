import db from '../database/database';

export interface Category {
  id?: number;
  nome: string;
}

export function createCategory(nome: string) {
  const stmt = db.prepare(`
    INSERT INTO categoria (nome)
    VALUES (?)
  `);

  return stmt.run(nome);
}

export function getAllCategories() {
  const stmt = db.prepare(`
    SELECT * FROM categoria
    ORDER BY nome
  `);

  return stmt.all();
}

export function getCategoryById(id: number) {
  const stmt = db.prepare(`
    SELECT * FROM categoria WHERE id = ?
  `);

  return stmt.get(id);
}