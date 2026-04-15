import { listCart } from './CartService';
import { createOrder, createOrderItem } from '../models/OrderModel';
import db from '../database/database';

export function checkout(userId: number) {
  const itens = listCart(userId);

  if (!itens || itens.length === 0) {
    throw new Error('Carrinho vazio');
  }

  const total = itens.reduce((acc: number, item: any) => {
    return acc + item.preco * item.quantidade;
  }, 0);

  const result = createOrder({
    usuario_id: userId,
    total
  });

  const pedidoId = result.lastInsertRowid;

  itens.forEach((item: any) => {
    createOrderItem({
      pedido_id: pedidoId,
      produto_id: item.produto_id,
      quantidade: item.quantidade,
      preco: item.preco
    });
  });

  db.prepare(`DELETE FROM carrinho WHERE usuario_id = ?`).run(userId);

  return pedidoId;
}