import prisma from '../config/prisma';
import { AppError } from '../errors/AppError';

export async function addProductToCart(
  userId: number,
  productId: number,
  quantity: number
) {
  const product = await prisma.product.findUnique({
    where: { id: productId }
  });

  if (!product) {
    throw new AppError('Produto não encontrado', 404);
  }

  const existing = await prisma.cart.findFirst({
    where: {
      userId,
      productId
    }
  });

  const quantidadeAtual = existing?.quantity || 0;

  if (quantidadeAtual + quantity > product.stock) {
    throw new AppError(
      'Quantidade indisponível em estoque',
      400
    );
  }

  if (existing) {
    return prisma.cart.update({
      where: { id: existing.id },
      data: {
        quantity: {
          increment: quantity
        }
      }
    });
  }

  return prisma.cart.create({
    data: {
      userId,
      productId,
      quantity
    }
  });
}

export async function listCart(userId: number) {
  return prisma.cart.findMany({
    where: { userId },
    include: {
      Product: true
    }
  });
}

export async function removeItem(cartId: number) {
  const item = await prisma.cart.findUnique({
    where: { id: cartId }
  });

  if (!item) {
    throw new AppError('Item não encontrado', 404);
  }

  return prisma.cart.delete({
    where: { id: cartId }
  });
}

export async function updateItem(
  cartId: number,
  quantidade: number
) {
  if (quantidade <= 0) {
    throw new AppError('Quantidade inválida', 400);
  }

  const item = await prisma.cart.findUnique({
    where: { id: cartId },
    include: {
      Product: true
    }
  });

  if (!item) {
    throw new AppError('Item não encontrado', 404);
  }

  if (quantidade > item.Product.stock) {
    throw new AppError(
      'Quantidade indisponível',
      400
    );
  }

  return prisma.cart.update({
    where: { id: cartId },
    data: {
      quantity: quantidade
    }
  });
}

export async function getCartByUser(userId: number) {
  return prisma.cart.findMany({
    where: { userId }
  });
}