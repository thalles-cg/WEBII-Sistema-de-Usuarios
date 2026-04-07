import { Request, Response } from 'express';
import { registerUser, verifyEmailCode, resendCode, loginUser } from '../services/UserService';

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

export function verifyEmail(req: Request, res: Response) {
  try {
    const { email, codigo } = req.body;

    if (!email || !codigo) {
      return res.status(400).send('Dados obrigatórios');
    }

    verifyEmailCode(email, codigo);

    return res.send('Email validado com sucesso!');
  } catch (error: any) {
    return res.status(400).send(error.message);
  }
}

export function resendVerification(req: Request, res: Response) {
  try {
    const { email } = req.body;

    resendCode(email);

    return res.send('Novo código enviado!');
  } catch (error: any) {
    return res.status(400).send(error.message);
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, senha, perfil } = req.body;

    if (!email || !senha || !perfil) {
      return res.status(400).send('Dados obrigatórios');
    }

    const user = await loginUser(email, senha, perfil);

    if (user.email_validado === 0) {
      return res.redirect(`/login?verify=true&email=${email}`);
    }

    req.session.user = {
      id: user.id!,
      nome: user.nome,
      perfil: user.perfil
    };

    return res.redirect('/');
  } catch (error: any) {
    return res.status(400).send(error.message);
  }
}

export function logout(req: Request, res: Response) {
  req.session.destroy(() => {
    res.redirect('/login');
  });
}