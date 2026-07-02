import fs from "node:fs/promises";
import prisma from "../config/prisma";
import { AppError } from "../errors/AppError";

type CreateCommentInput = {
  texto: string;
  foto?: string;
  productId: number;
  userId: number;
};

export async function createComment(
  data: CreateCommentInput
) {

  const product = await prisma.product.findUnique({
    where: {
      id: data.productId
    }
  });

  if (!product) {
    throw new AppError(
      "Produto não encontrado",
      404
    );
  }

  return prisma.comment.create({
    data: {
      texto: data.texto,
      foto: data.foto,
      productId: data.productId,
      userId: data.userId
    }
  });
}

export async function listComments(productId: number) {
  return prisma.comment.findMany({
    where: {
      productId
    },
    include: {
      user: {
        select: {
          id: true,
          nome: true
        }
      },
      likes: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });
}

export async function updateComment(
  commentId: number,
  userId: number,
  texto: string,
  foto?: string
) {
  const comment = await prisma.comment.findUnique({
    where: {
      id: commentId
    }
  });

  if (!comment) {
    throw new AppError(
      "Comentário não encontrado",
      404
    );
  }

  if (comment.userId !== userId) {
    throw new AppError(
      "Você não pode editar este comentário",
      403
    );
  }

  if (foto && comment.foto) {
    try {
      await fs.unlink(`.${comment.foto}`);
    } catch {}
  }

  return prisma.comment.update({
    where: {
      id: commentId
    },
    data: {
      texto,
      ...(foto && { foto })
    }
  });
}

export async function deleteComment(
  commentId: number,
  user: {
    id: number;
    perfil: string;
  }
) {
  const comment = await prisma.comment.findUnique({
    where: {
      id: commentId
    }
  });

  if (!comment) {
    throw new AppError(
      "Comentário não encontrado",
      404
    );
  }

  const podeExcluir = user.perfil === "admin" || comment.userId === user.id;

  if (!podeExcluir) {
    throw new AppError(
      "Sem permissão",
      403
    );
  }

  if (comment.foto) {
    try {
      await fs.unlink(`.${comment.foto}`);
    } catch {}
  }

  return prisma.$transaction([
    prisma.commentLike.deleteMany({ where: { commentId } }),
    prisma.comment.delete({ where: { id: commentId } })
  ]);
}