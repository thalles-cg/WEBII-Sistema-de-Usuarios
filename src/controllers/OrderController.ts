import { Request, Response } from 'express';
import { checkout } from '../services/OrderService';
import { 
  getOrdersByUser, 
  getOrdersBySeller, 
  type Order
} from '../models/OrderModel';

export function checkoutController(req: Request, res: Response) {
  const userId = req.session.user!.id;

  try {
    checkout(userId);
    res.redirect('/orders');
  } catch (error: any) {
    res.status(400).send(error.message);
  }
}

export function ordersPage(req: Request, res: Response) {
  const user = req.session.user!;
  let pedidos: Order[] = [];

  if (user.perfil === 'comprador') {
    pedidos = getOrdersByUser(user.id);
  } else if (user.perfil === 'vendedor') {
    pedidos = getOrdersBySeller(user.id);
  } else {
    pedidos = [];
  }

  res.render('orders', {
    pedidos,
    user
  });
}