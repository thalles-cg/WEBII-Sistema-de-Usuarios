import { Request, Response, NextFunction } from 'express';

import prisma from '../config/prisma';
import { checkout, updateOrderStatus } from '../services/OrderService';

export async function checkoutController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.session.user!.id;

    await checkout(userId);

    return res.redirect('/orders');

  } catch (error) {
    next(error);
  }
}

export async function ordersPage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const user = req.session.user!;

    let pedidos: Awaited<ReturnType<typeof prisma.order.findMany>> = [];

    if (user.perfil === 'comprador') {

      pedidos = await prisma.order.findMany({
        where: {
          userId: user.id
        },
        include: {
          items: {
            include: {
              Product: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
    }

    if (user.perfil === 'vendedor') {

      pedidos = await prisma.order.findMany({
        where: {
          items: {
            some: {
              Product: {
                userId: user.id
              }
            }
          }
        },
        include: {
          items: {
            include: {
              Product: true
            }
          },
          User: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
    }

    return res.render('orders', {
      pedidos,
      user
    });

  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatusController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {

    await updateOrderStatus(
      Number(req.params.id),
      req.session.user!.id,
      req.body.status
    );

    res.redirect("/orders");

  } catch (error) {
    next(error);
  }
}