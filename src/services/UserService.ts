import bcrypt from 'bcrypt';
import { RunResult } from 'better-sqlite3';
import { AppError } from '../errors/AppError';
import { 
  createUser, 
  findUserByEmail, 
  User, 
  findUserByEmailAndCode, 
  validateUserEmail, 
  updateValidationCode, 
  findAllUsers, 
  deactivateUser,
  activateUser,
  updateLastAccess as updateLastAccessModel,
  findUserById,
  CreateUserDTO,
  SafeUser
} from '../models/UserModel';

function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString(); 
}

export async function registerUser(user: CreateUserDTO): Promise<RunResult> {
  const existingUser = findUserByEmail(user.email);

  if (existingUser) {
    throw new AppError('Email já cadastrado', 409);
  }

  const hashedPassword = await bcrypt.hash(user.senha, 10);

  const codigo = generateCode();
  const expiracao = new Date(Date.now() + 15 * 60 * 1000);

  return createUser({
    nome: user.nome,
    email: user.email,
    senha: hashedPassword,
    perfil: user.perfil,
    codigo_validacao: codigo,
    expiracao_codigo: expiracao.toISOString()
  });
}

export function verifyEmailCode(email: string, code: string): SafeUser {
  const user = findUserByEmailAndCode(email, code);

  if (!user) {
    throw new AppError('Código inválido', 400);
  }

  if (!user.expiracao_codigo) {
    throw new AppError('Código já utilizado', 400);
  }

  const now = new Date();
  const expiracao = new Date(user.expiracao_codigo);

  if (now > expiracao) {
    throw new AppError('Código expirado', 400);
  }

  validateUserEmail(user.id!);

  const { senha, ...safeUser } = user;
  return safeUser;
}

export function resendCode(email: string): void {
  const user = findUserByEmail(email);

  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  const codigo = generateCode();
  const expiracao = new Date(Date.now() + 15 * 60 * 1000);

  updateValidationCode(
    email,
    codigo,
    expiracao.toISOString()
  );
}

export async function loginUser(
  email: string,
  senha: string,
  perfil: User['perfil']
): Promise<SafeUser> {
  const user = findUserByEmail(email);

  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }
  if (user.ativo === 0) {
    throw new AppError('Usuário desativado', 403);
  }
  if (user.perfil !== perfil) {
    throw new AppError('Perfil incorreto', 403);
  }

  const senhaValida = await bcrypt.compare(senha, user.senha);

  if (!senhaValida) {
    throw new AppError('Senha inválida', 401);
  }

  const { senha: _, ...safeUser } = user;
  return safeUser;
}

export function listUsers(): SafeUser[] {
  return findAllUsers();
}

export function disableUser(userId: number): RunResult {
  const targetUser = findUserById(userId);

  if (!targetUser) {
    throw new AppError('Usuário não encontrado', 404);
  }
  if (targetUser.perfil === 'admin') {
    throw new AppError('Não é permitido desativar outro administrador', 403);
  }

  return deactivateUser(userId);
}

export function activateUserService(id: number, adminId: number): RunResult {
  if (id === adminId) {
    throw new AppError('Você não pode reativar/desativar sua própria conta', 403);
  }

  return activateUser(id);
}

export function updateLastAccess(userId: number): RunResult {
  return updateLastAccessModel(userId);
}