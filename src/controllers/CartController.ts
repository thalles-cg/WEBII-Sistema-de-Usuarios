import { Request, Response } from 'express';
import { 
  listCart,
  addProductToCart,
  removeItem
} from '../services/CartService';

export function cartPage(req: Request, res: Response) {
  const userId = req.session.user!.id;

  const itens = listCart(userId);

  const total = itens.reduce((acc: number, item: any) => {
    return acc + item.preco * item.quantidade;
  }, 0);

  res.render('cart', {
    itens,
    total,
    user: req.session.user
  });
}

export function addToCartController(req: Request, res: Response) {
  const userId = req.session.user!.id;
  const { productId } = req.body;

  addProductToCart(userId, Number(productId));

  res.redirect('/cart');
}

export function removeFromCartController(req: Request, res: Response) {
  const { productId } = req.body;

  removeItem(Number(productId));

  res.redirect('/cart');
}