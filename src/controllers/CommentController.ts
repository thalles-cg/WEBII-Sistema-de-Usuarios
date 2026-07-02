import { Request, Response, NextFunction } from "express";
import {
  createComment,
  updateComment,
  deleteComment
} from "../services/CommentService";
import {
  commentImageUpload,
  getLocalCommentImageUrl,
  removeLocalProductImage
} from "../config/upload";
import { AppError } from "../errors/AppError";

export async function createCommentController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  commentImageUpload.single("foto")(req, res, async (error: any) => {
    if (error) {
      return res.redirect(
        `/product-details?id=${req.body.productId}&error=${encodeURIComponent(error.message)}`
      );
    }

    try {
      const user = req.session.user!;
      const { texto, productId } = req.body;

      if (!texto?.trim()) {
        if (req.file) {
          await removeLocalProductImage(req.file);
        }
        throw new AppError("Digite um comentário.", 400);
      }

      let foto: string | undefined;
      if (req.file) {
        foto = getLocalCommentImageUrl(req.file);
      }

      await createComment({
        texto: texto.trim(),
        foto,
        productId: Number(productId),
        userId: user.id
      });

      return res.redirect(
        `/product-details?id=${productId}`
      );
    } catch (err) {
      if (req.file) {
        await removeLocalProductImage(req.file);
      }
      next(err);
    }
  });
}

export async function updateCommentController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  commentImageUpload.single("foto")(req, res, async (error: any) => {
    if (error) {
      return next(error);
    }

    try {
      const user = req.session.user!;
      const { commentId, texto, productId } = req.body;

      if (!texto?.trim()) {
        if (req.file) {
          await removeLocalProductImage(req.file);
        }
        throw new AppError("Comentário vazio.", 400);
      }

      let foto: string | undefined;
      if (req.file) {
        foto = getLocalCommentImageUrl(req.file);
      }

      await updateComment(
        Number(commentId),
        user.id,
        texto.trim(),
        foto
      );

      return res.redirect(
        `/product-details?id=${productId}`
      );
    } catch (err) {
      if (req.file) {
        await removeLocalProductImage(req.file);
      }
      next(err);
    }
  });
}

export async function deleteCommentController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { commentId, productId } = req.body;

    await deleteComment(
      Number(commentId),
      req.session.user!
    );

    return res.redirect(
      `/product-details?id=${productId}`
    );
  } catch (error) {
    next(error);
  }
}
