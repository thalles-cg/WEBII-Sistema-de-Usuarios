import { Request, Response, NextFunction } from "express";
import { toggleCommentLike } from "../services/CommentLikeService";

export async function toggleCommentLikeController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const commentId = Number(req.params.id);
    const productId = req.body.productId;

    await toggleCommentLike(
      commentId,
      req.session.user!.id
    );

    return res.redirect(
      `/product-details?id=${productId}`
    );
  } catch (error) {
    next(error);
  }
}
