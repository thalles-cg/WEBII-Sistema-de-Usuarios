import { Request, Response } from 'express';
import { 
  getProductDetails,
  listProductsByCategory,
  createProductService,
  listProductsBySeller,
  getAvailableStock
} from '../services/ProductService';

export function productDetailsPage(req: Request, res: Response) {
  try {
    const { id } = req.query;

    const produto = getProductDetails(Number(id));

    const availableStock = getAvailableStock(
      produto.id!,
      req.session.user!.id
    );

    res.render('product-details', {
      produto,
      availableStock
    });

  } catch (error: any) {
    res.status(400).send(error.message);
  }
}

export function productsByCategory(req: Request, res: Response) {
  const { categoriaId } = req.params;

  const produtos = listProductsByCategory(Number(categoriaId));

  res.render('categories', {
    produtos
  });
}

export function createProductController(req: Request, res: Response) {
  try {
    createProductService(req.body, req.session.user);

    return res.redirect('/seller-dashboard');
  } catch (error: any) {
    return res.status(400).send(error.message);
  }
}

export function sellerDashboardPage(req: Request, res: Response) {
  try {
    const { q } = req.query;
    
    const user = req.session.user;
    let produtos = listProductsBySeller(user!.id);

    if (q){
      produtos = produtos.filter(p =>
        p.nome.toLowerCase().includes(String(q).toLowerCase())
      );
    }

    res.render('seller-dashboard', {
      produtos,
      query: q || ''
    });

  } catch (error: any) {
    res.status(400).send(error.message);
  }
}