import db from '../database/database';

export interface CartItem {
  id?: number;
  usuario_id: number;
  produto_id: number;
  quantidade: number;
}

export function addToCart(userId: number, productId: number) {
  const existing = db.prepare(`
    SELECT * FROM carrinho 
    WHERE usuario_id = ? AND produto_id = ?
  `).get(userId, productId) as CartItem;

  if (existing) {
    return db.prepare(`
      UPDATE carrinho 
      SET quantidade = quantidade + 1
      WHERE id = ?
    `).run(existing.id);
  }

  return db.prepare(`
    INSERT INTO carrinho (usuario_id, produto_id)
    VALUES (?, ?)
  `).run(userId, productId);
}

export function getCartByUser(userId: number) {
  const stmt = db.prepare(`
    SELECT c.*, p.nome, p.preco
    FROM carrinho c
    JOIN produto p ON c.produto_id = p.id
    WHERE c.usuario_id = ?
  `);

  return stmt.all(userId);
}

export function removeFromCart(id: number) {
  return db.prepare(`
    DELETE FROM carrinho WHERE id = ?
  `).run(id);
}

export function updateCartItem(id: number, quantidade: number) {
  return db.prepare(`
    UPDATE carrinho SET quantidade = ?
    WHERE id = ?
  `).run(quantidade, id);
}