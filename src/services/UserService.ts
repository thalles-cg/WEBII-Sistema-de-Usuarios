import bcrypt from 'bcrypt';
import prisma from '../config/prisma';
import { AppError } from '../errors/AppError';

function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString(); 
}

export async function registerUser(user: {
  nome: string;
  email: string;
  senha: string;
  perfil: string;
}) {

  const existingUser = await prisma.user.findUnique({
    where: { email: user.email }
  });

  if (existingUser) {
    throw new AppError('Email já cadastrado', 409);
  }

  const hashedPassword = await bcrypt.hash(user.senha, 10);

  const codigo = generateCode();
  const expiracao = new Date(Date.now() + 15 * 60 * 1000);

  if (!['comprador', 'vendedor', 'admin'].includes(user.perfil)) {
    throw new AppError('Perfil inválido', 400);
  }

  const createdUser = await prisma.user.create({
    data: {
      nome: user.nome,
      email: user.email,
      senha: hashedPassword,
      perfil: user.perfil,
      codigo_validacao: codigo,
      expiracao_codigo: expiracao
    }
  });

  return createdUser;
}

export async function verifyEmailCode(email: string, code: string) {
  const user = await prisma.user.findFirst({
    where: {
      email,
      codigo_validacao: code
    }
  });

  if (!user) {
    throw new AppError('Código inválido', 400);
  }

  if (!user.expiracao_codigo) {
    throw new AppError('Código já utilizado', 400);
  }

  if (new Date() > user.expiracao_codigo) {
    throw new AppError('Código expirado', 400);
  }

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      email_validado: true,
      codigo_validacao: null,
      expiracao_codigo: null
    }
  });

  const { senha, ...safeUser } = updatedUser;

  return safeUser;
}

export async function resendCode(email: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  const codigo = generateCode();
  const expiracao = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.user.update({
    where: { email },
    data: {
      codigo_validacao: codigo,
      expiracao_codigo: expiracao
    }
  });
}

export async function loginUser(
  email: string,
  senha: string,
  perfil: string
) {

  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  if (!user.ativo) {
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

export async function listUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      nome: true,
      email: true,
      perfil: true,
      ativo: true,
      ultimo_acesso: true
    }
  });
}

export async function disableUser(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  if (user.perfil === 'admin') {
    throw new AppError('Não é permitido desativar outro administrador', 403);
  }

  return prisma.user.update({
    where: { id: userId },
    data: { ativo: false }
  });
}

export async function activateUserService(id: number, adminId: number) {
  if (id === adminId) {
    throw new AppError(
      'Você não pode alterar sua própria conta',
      403
    );
  }

  const user = await prisma.user.findUnique({
    where: { id }
  });

  if (!user) {
    throw new AppError('Usuário não encontrado', 404);
  }

  return prisma.user.update({
    where: { id },
    data: { ativo: true }
  });
}

export async function updateLastAccess(userId: number) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      ultimo_acesso: new Date()
    }
  });
}

export async function getBuyerProfile(userId: number) {
  return prisma.buyerProfile.findUnique({
    where: {
      userId
    }
  });
}

type BuyerProfileInput = {
  telefone: string;
  enderecoCompleto: string;
  cidade: string;
  estado: string;
  cep: string;
  formaPagamento: string;
};

export async function saveBuyerProfile(
  userId: number,
  data: BuyerProfileInput
) {

  const user = await prisma.user.findUnique({
    where: {
      id: userId
    }
  });

  if (!user) {
    throw new AppError("Usuário não encontrado", 404);
  }

  if (user.perfil !== "comprador") {
    throw new AppError(
      "Apenas compradores possuem este perfil",
      403
    );
  }

  const existingProfile =
    await prisma.buyerProfile.findUnique({
      where: {
        userId
      }
    });

  if (existingProfile) {
    return prisma.buyerProfile.update({
      where: {
        userId
      },
      data
    });

  }

  return prisma.buyerProfile.create({
    data: {
      ...data,
      userId
    }
  });
}

type SellerProfileInput = {
  nomeLoja: string;
  descricao: string;
  telefone: string;
  cidade: string;
  estado: string;
  categorias: string;
};

export async function getSellerProfile(userId: number) {
  return prisma.sellerProfile.findUnique({
    where: {
      userId
    }
  });
}

export async function saveSellerProfile(
  userId: number,
  data: SellerProfileInput
) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId
    }
  });

  if (!user) {
    throw new AppError(
      "Usuário não encontrado",
      404
    );
  }

  if (user.perfil !== "vendedor") {
    throw new AppError(
      "Apenas vendedores possuem este perfil",
      403
    );
  }

  const existingProfile =
    await prisma.sellerProfile.findUnique({
      where: {
        userId
      }
    });

  if (existingProfile) {
    return prisma.sellerProfile.update({
      where: {
        userId
      },
      data
    });
  }

  return prisma.sellerProfile.create({
    data: {
      ...data,
      userId
    }
  });
}

export async function getSellerPublicProfile(userId: number) {
  return prisma.sellerProfile.findUnique({
    where: {
      userId
    },
    include: {
      user: {
        select: {
          id: true,
          nome: true
        }
      }
    }
  });
}