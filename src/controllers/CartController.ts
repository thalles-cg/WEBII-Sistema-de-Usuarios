import { Request, Response, NextFunction } from 'express';

import {
  listCart,
  addProductToCart,
  removeItem
} from '../services/CartService';

export async function cartPage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.session.user!.id;

    const itens = await listCart(userId);

    const total = itens.reduce((acc, item) => {
      return acc + item.Product.price * item.quantity;
    }, 0);

    return res.render('cart', {
      itens,
      total
    });

  } catch (error) {
    next(error);
  }
}

export async function addToCartController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.session.user!.id;
    const { productId, quantity } = req.body;

    await addProductToCart(
      userId,
      Number(productId),
      Number(quantity)
    );

    return res.redirect('/cart');

  } catch (error) {
    next(error);
  }
}

export async function removeFromCartController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { cartId } = req.body;

    await removeItem(Number(cartId));

    return res.redirect('/cart');

  } catch (error) {
    next(error);
  }
}