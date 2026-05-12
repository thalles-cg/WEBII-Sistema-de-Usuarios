import db from '../database/database';
import { RunResult } from 'better-sqlite3';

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
  ultimo_acesso?: string;
}

export type SafeUser = Omit<User, 'senha'>;

export type CreateUserDTO = {
  nome: string;
  email: string;
  senha: string;
  perfil: 'admin' | 'comprador' | 'vendedor';
  codigo_validacao?: string;
  expiracao_codigo?: string;
};

export function findUserByEmail(email: string): User | undefined {
  const stmt = db.prepare('SELECT * FROM usuario WHERE email = ?');
  return stmt.get(email) as User | undefined;
}

export function findUserById(id: number): User | undefined {
  const stmt = db.prepare('SELECT * FROM usuario WHERE id = ?');
  return stmt.get(id) as User | undefined;
}

export function findUserByEmailAndCode(email: string, code: string): User | undefined {
  const stmt = db.prepare(`
    SELECT * FROM usuario 
    WHERE email = ? AND codigo_validacao = ?
  `);
  return stmt.get(email, code) as User | undefined;
}

export function createUser(user: CreateUserDTO): RunResult {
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

export function findAllUsers(): SafeUser[] {
  const stmt = db.prepare(`
    SELECT id, nome, email, perfil, ativo, ultimo_acesso  
    FROM usuario
  `);

  return stmt.all() as SafeUser[];
}

export function validateUserEmail(userId: number): RunResult {
  const stmt = db.prepare(`
    UPDATE usuario 
    SET email_validado = 1, codigo_validacao = NULL, expiracao_codigo = NULL
    WHERE id = ?
  `);

  return stmt.run(userId);
}

export function updateValidationCode(
  email: string,
  code: string,
  expiracao: string
): RunResult {
  const stmt = db.prepare(`
    UPDATE usuario
    SET codigo_validacao = ?, expiracao_codigo = ?
    WHERE email = ?
  `);

  return stmt.run(code, expiracao, email);
}

export function deactivateUser(userId: number): RunResult {
  const stmt = db.prepare(`
    UPDATE usuario 
    SET ativo = 0
    WHERE id = ?
  `);

  return stmt.run(userId);
}

export function activateUser(userId: number): RunResult {
  const stmt = db.prepare(`
    UPDATE usuario 
    SET ativo = 1 
    WHERE id = ?
  `);

  return stmt.run(userId);
}

export function updateLastAccess(userId: number): RunResult {
  const stmt = db.prepare(`
    UPDATE usuario
    SET ultimo_acesso = datetime('now')
    WHERE id = ?
  `);

  return stmt.run(userId);
}