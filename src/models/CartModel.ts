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

  const produto = db.prepare(`
    SELECT quantidade FROM produto WHERE id = ?
  `).get(productId) as any;

  if (!produto) {
    throw new Error('Produto não encontrado');
  }

  const quantidadeAtual = existing ? existing.quantidade : 0;

  if (quantidadeAtual + 1 > produto.quantidade) {
    throw new Error('Quantidade indisponível em estoque');
  }

  if (existing) {
    return db.prepare(`
      UPDATE carrinho 
      SET quantidade = quantidade + 1
      WHERE id = ?
    `).run(existing.id);
  }

  return db.prepare(`
    INSERT INTO carrinho (usuario_id, produto_id, quantidade)
    VALUES (?, ?, 1)
  `).run(userId, productId);
}

export function getCartByUser(userId: number) {
  const stmt = db.prepare(`
    SELECT c.*, p.nome, p.preco
    FROM carrinho c
    JOIN produto p ON c.produto_id = p.id
    WHERE c.usuario_id = ?
  `);

  return stmt.all(userId) as CartItem[];
}

export function removeFromCart(id: number) {
  return db.prepare(`
    DELETE FROM carrinho WHERE id = ?
  `).run(id);
}

export function updateCartItem(id: number, quantidade: number) {
  const item = db.prepare(`
    SELECT * FROM carrinho WHERE id = ?
  `).get(id) as CartItem;

  if (!item) {
    throw new Error('Item não encontrado');
  }

  const produto = db.prepare(`
    SELECT quantidade FROM produto WHERE id = ?
  `).get(item.produto_id) as any;

  if (!produto || quantidade > produto.quantidade) {
    throw new Error('Quantidade indisponível');
  }

  return db.prepare(`
    UPDATE carrinho SET quantidade = ?
    WHERE id = ?
  `).run(quantidade, id);
}