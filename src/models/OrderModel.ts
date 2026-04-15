import db from '../database/database';

export interface Order {
  id?: number;
  usuario_id: number;
  total: number;
  criado_em?: string;
}

export function createOrder(order: Order) {
  const stmt = db.prepare(`
    INSERT INTO pedido (usuario_id, total, status)
    VALUES (?, ?, 'pendente')
  `);

  return stmt.run(order.usuario_id, order.total);
}

export function createOrderItem(item: any) {
  const stmt = db.prepare(`
    INSERT INTO pedido_item (pedido_id, produto_id, quantidade, preco)
    VALUES (?, ?, ?, ?)
  `);

  return stmt.run(
    item.pedido_id,
    item.produto_id,
    item.quantidade,
    item.preco
  );
}

export function getOrdersByUser(userId: number) {
  const stmt = db.prepare(`
    SELECT 
      p.*,
      COUNT(pi.id) as total_itens
    FROM pedido p
    LEFT JOIN pedido_item pi ON pi.pedido_id = p.id
    WHERE p.usuario_id = ?
    GROUP BY p.id
    ORDER BY p.criado_em DESC
  `);

  return stmt.all(userId) as Order[];
}

export function getOrderItems(pedidoId: number) {
  const stmt = db.prepare(`
    SELECT pi.*, p.nome
    FROM pedido_item pi
    JOIN produto p ON p.id = pi.produto_id
    WHERE pi.pedido_id = ?
  `);

  return stmt.all(pedidoId);
}

export function getOrdersBySeller(vendedorId: number) {
  const stmt = db.prepare(`
    SELECT 
      ped.id,
      ped.criado_em,
      ped.status,
      SUM(pi.preco * pi.quantidade) as total,
      u.nome as comprador_nome,
      COUNT(pi.id) as total_itens
    FROM pedido ped
    JOIN pedido_item pi ON pi.pedido_id = ped.id
    JOIN produto p ON p.id = pi.produto_id
    JOIN usuario u ON u.id = ped.usuario_id
    WHERE p.vendedor_id = ?
    GROUP BY ped.id
    ORDER BY ped.criado_em DESC
  `);

  return stmt.all(vendedorId) as Order[];
}