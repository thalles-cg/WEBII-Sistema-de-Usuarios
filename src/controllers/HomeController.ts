import { Request, Response, NextFunction } from 'express';
import { listProducts } from '../services/ProductService';
import { listCategories } from "../services/CategoryService";

export async function homePage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { q } = req.query;

    let produtos = await listProducts();
    const categorias = await listCategories();

    if (q) {
      const query = String(q).toLowerCase();

      produtos = produtos.filter((p) =>
        p.name.toLowerCase().includes(query)
      );
    }

    return res.render('index', {
      produtos,
      categorias,
      query: q || ''
    });

  } catch (error) {
    next(error);
  }
}