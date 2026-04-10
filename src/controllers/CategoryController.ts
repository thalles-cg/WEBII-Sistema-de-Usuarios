import { Request, Response } from 'express';
import { listCategories } from '../services/CategoryService';
import { listProductsByCategory } from '../services/ProductService';
import { Product } from '../models/ProductModel';

export function categoriesPage(req: Request, res: Response) {
  const categorias = listCategories();

  let produtos: Product[] = [];

  if (req.query.categoriaId) {
    produtos = listProductsByCategory(Number(req.query.categoriaId));
  }

  res.render('categories', {
    categorias,
    produtos,
    user: req.session.user
  });
}