import prisma from '../config/prisma';
import { AppError } from '../errors/AppError';
import { listCart } from './CartService';

export async function checkout(userId: number) {
  const itens = await listCart(userId);

  if (!itens || itens.length === 0) {
    throw new AppError('Carrinho vazio', 400);
  }

  for (const item of itens) {
    if (!item.Product) {
      throw new AppError('Produto não encontrado', 404);
    }

    if (item.Product.stock < item.quantity) {
      throw new AppError(
        `Estoque insuficiente para "${item.Product.name}"`,
        400
      );
    }
  }

  const total = itens.reduce(
    (acc, item) => acc + item.Product.price * item.quantity,
    0
  );

  const [order] = await prisma.$transaction([
    prisma.order.create({
      data: {
        userId,
        total,
        items: {
          create: itens.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.Product.price
          }))
        }
      }
    }),
    ...itens.map((item) =>
      prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } }
      })
    ),
    prisma.cart.deleteMany({
      where: { userId }
    })
  ]);

  return order.id;
}

export async function updateOrderStatus(
  orderId: number,
  sellerId: number,
  status: string
) {
  const pedido = await prisma.order.findUnique({
    where: {
      id: orderId
    },
    include: {
      items: {
        include: {
          Product: true
        }
      }
    }
  });

  if (!pedido) {
    throw new AppError(
      "Pedido não encontrado",
      404
    );
  }

  const pertenceAoVendedor =
    pedido.items.some(item =>
      item.Product.userId === sellerId
    );

  if (!pertenceAoVendedor) {
    throw new AppError(
      "Você não pode alterar este pedido",
      403
    );
  }

  return prisma.order.update({
    where: {
      id: orderId
    },
    data: {
      status
    }
  });
}