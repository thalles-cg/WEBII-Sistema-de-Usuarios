import { Request, Response, NextFunction } from "express";

import { listProductsByCategory } from "../services/ProductService";
import { listCategories } from "../services/CategoryService";

export async function categoriesPage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {

    const categorias = await listCategories();

    let produtos: Awaited<
      ReturnType<typeof listProductsByCategory>
    > = [];

    if (req.query.categoriaId) {

      produtos = await listProductsByCategory(
        Number(req.query.categoriaId)
      );

    }

    res.render("categories", {
      categorias,
      produtos
    });

  } catch (error) {
    next(error);
  }
}