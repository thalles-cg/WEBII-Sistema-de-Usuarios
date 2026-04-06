import db from '../database/database';

export interface User {
  id?: number;
  nome: string;
  email: string;
  senha: string;
  perfil: 'admin' | 'comprador' | 'vendedor';
  ativo?: number;
  email_validado?: number;
  codigo_validacao?: string;
  expiracao_codigo?: string;
}

export function findUserByEmail(email: string) {
  const stmt = db.prepare('SELECT * FROM usuario WHERE email = ?');
  return stmt.get(email);
}

export function createUser(user: User) {
  const stmt = db.prepare(`
    INSERT INTO usuario 
    (nome, email, senha, perfil, codigo_validacao, expiracao_codigo)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  return stmt.run(
    user.nome,
    user.email,
    user.senha,
    user.perfil,
    user.codigo_validacao,
    user.expiracao_codigo
  );
}