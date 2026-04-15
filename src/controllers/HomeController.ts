import { Request, Response } from 'express';
import { listProducts } from '../services/ProductService';
import { getAllCategories } from '../models/CategoryModel';

export function homePage(req: Request, res: Response) {
  try {
    const { q } = req.query;

    let produtos = listProducts();
    const categorias = getAllCategories();

    if (q) {
      produtos = produtos.filter(p =>
        p.nome.toLowerCase().includes(String(q).toLowerCase())
      );
    }

    res.render('index', {
      user: req.session.user,
      produtos,
      categorias,
      query: q || ''
    });

  } catch (error: any) {
    res.status(500).send(error.message);
  }
}