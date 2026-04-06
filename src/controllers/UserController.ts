import { Request, Response } from 'express';
import { registerUser } from '../services/UserService';

export async function signup(req: Request, res: Response) {
  try {
    const { nome, sobrenome, email, senha, confirmarSenha, perfil } = req.body;

    const nomeCompleto = `${nome} ${sobrenome}`.trim();

    if (!nome || !sobrenome || !email || !senha || !perfil) {
      return res.status(400).send('Todos os campos são obrigatórios');
    }
    if (senha !== confirmarSenha) {
      return res.status(400).send('As senhas não coincidem');
    }
    if (!email.match(/^\S+@\S+\.\S+$/)) {
      return res.status(400).send('Email inválido');
    }
    if (!['comprador', 'vendedor'].includes(perfil)) {
      return res.status(400).send('Perfil inválido');
    }

    await registerUser({ nome: nomeCompleto, email, senha, perfil });

    return res.redirect('/login'); 
  } catch (error: any) {
    return res.status(400).send(error.message);
  }
}