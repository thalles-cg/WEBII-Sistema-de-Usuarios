import { Request, Response } from 'express';
import { 
  listProducts,
  getProductDetails,
  listProductsByCategory
} from '../services/ProductService';

export function productDetailsPage(req: Request, res: Response) {
  try {
    const { id } = req.query;

    const produto = getProductDetails(Number(id));

    res.render('product-details', {
      produto,
      user: req.session.user
    });

  } catch (error: any) {
    res.status(400).send(error.message);
  }
}

export function productsByCategory(req: Request, res: Response) {
  const { categoriaId } = req.params;

  const produtos = listProductsByCategory(Number(categoriaId));

  res.render('categories', {
    produtos,
    user: req.session.user
  });
}