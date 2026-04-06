import bcrypt from 'bcrypt';
import { createUser, findUserByEmail, User } from '../models/UserModel';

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