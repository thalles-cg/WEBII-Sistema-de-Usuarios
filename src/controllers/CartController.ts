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
    total
  });
}

export function addToCartController(req: Request, res: Response) {
  try {
    const userId = req.session.user!.id;
    const { productId } = req.body;

    addProductToCart(userId, Number(productId));

    res.redirect('/cart');
  } catch (error: any) {
    res.status(400).send(error.message);
  }
}

export function removeFromCartController(req: Request, res: Response) {
  const { productId } = req.body;

  removeItem(Number(productId));

  res.redirect('/cart');
}