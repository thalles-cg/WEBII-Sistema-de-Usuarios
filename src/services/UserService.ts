import bcrypt from 'bcrypt';
import { 
  createUser, 
  findUserByEmail, 
  User, 
  findUserByEmailAndCode, 
  validateUserEmail, 
  updateValidationCode, 
  getAllUsers, 
  deactivateUser,
  activateUser,
  updateLastAccess as updateLastAccessModel,
  findUserById
} from '../models/UserModel';

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString(); 
}

export async function registerUser(user: User) {
  const existingUser = findUserByEmail(user.email);

  if (existingUser) {
    throw new Error('Email já cadastrado');
  }

  const hashedPassword = await bcrypt.hash(user.senha, 10);

  const codigo = generateCode();
  const expiracao = new Date(Date.now() + 15 * 60 * 1000);

  const newUser = {
    nome: user.nome,
    email: user.email,
    senha: hashedPassword,
    perfil: user.perfil,
    codigo_validacao: codigo,
    expiracao_codigo: expiracao.toISOString()
  };

  return createUser(newUser);
}

export function verifyEmailCode(email: string, code: string) {
  const user = findUserByEmailAndCode(email, code);

  if (!user) {
    throw new Error('Código inválido');
  }
  if (!user.expiracao_codigo) {
    throw new Error('Código inválido ou já utilizado');
  }

  const now = new Date();
  const expiracao = new Date(user.expiracao_codigo);

  if (now > expiracao) {
    throw new Error('Código expirado');
  }

  validateUserEmail(user.id!);
  return user;
}

export function resendCode(email: string) {
  const user = findUserByEmail(email);

  if (!user) {
    throw new Error('Usuário não encontrado');
  }

  const codigo = generateCode();
  const expiracao = new Date(Date.now() + 15 * 60 * 1000);

  return updateValidationCode(
    email,
    codigo,
    expiracao.toISOString()
  );
}

export async function loginUser(email: string, senha: string, perfil: string) {
  const user = findUserByEmail(email);

  if (!user) {
    throw new Error('Usuário não encontrado');
  }

  if (user.ativo === 0) {
    throw new Error('Usuário desativado');
  }

  if (user.perfil !== perfil) {
    throw new Error('Perfil incorreto');
  }

  const senhaValida = await bcrypt.compare(senha, user.senha);

  if (!senhaValida) {
    throw new Error('Senha inválida');
  }

  return user;
}

export function listUsers() {
  return getAllUsers();
}

export function disableUser(userId: number) {
  const targetUser = findUserById(userId);

  if (targetUser.perfil === 'admin') 
    throw new Error('Não é permitido desativar outro administrador');

  return deactivateUser(userId);
}

export function activateUserService(id: number, adminId: number) {
  if (id === adminId) {
    throw new Error('Você não pode reativar/desativar sua própria conta');
  }

  return activateUser(id);
}

export function updateLastAccess(userId: number) {
  return updateLastAccessModel(userId);
}