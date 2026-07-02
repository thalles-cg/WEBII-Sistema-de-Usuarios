import prisma from "../config/prisma";
import { AppError } from "../errors/AppError";

export async function toggleCommentLike(
  commentId: number,
  userId: number
) {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId }
  });

  if (!comment) {
    throw new AppError("Comentário não encontrado", 404);
  }

  const existing = await prisma.commentLike.findUnique({
    where: {
      userId_commentId: {
        userId,
        commentId
      }
    }
  });

  if (existing) {
    await prisma.commentLike.delete({
      where: { id: existing.id }
    });

    return { liked: false };
  }

  await prisma.commentLike.create({
    data: {
      userId,
      commentId
    }
  });

  return { liked: true };
}
