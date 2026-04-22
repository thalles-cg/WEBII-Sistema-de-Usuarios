import db from '../database/database';

export interface Product {
  id?: number;
  nome: string;
  descricao?: string;
  preco: number;
  quantidade: number;
  categoria_id?: number;
  vendedor_id: number;
  ativo?: number;
  criado_em?: string;
}

export function createProduct(product: Product) {
  const stmt = db.prepare(`
    INSERT INTO produto 
    (nome, descricao, preco, quantidade, categoria_id, vendedor_id)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  return stmt.run(
    product.nome,
    product.descricao,
    product.preco,
    product.quantidade,
    product.categoria_id,
    product.vendedor_id
  );
}

export function getAllProducts() {
  const stmt = db.prepare(`
    SELECT p.*, c.nome as categoria_nome, u.nome as vendedor_nome
    FROM produto p
    LEFT JOIN categoria c ON p.categoria_id = c.id
    LEFT JOIN usuario u ON p.vendedor_id = u.id
    WHERE p.ativo = 1
  `);

  return stmt.all() as Product[];
}

export function getProductById(id: number) {
  const stmt = db.prepare(`
    SELECT p.*, c.nome as categoria_nome, u.nome as vendedor_nome
    FROM produto p
    LEFT JOIN categoria c ON p.categoria_id = c.id
    LEFT JOIN usuario u ON p.vendedor_id = u.id
    WHERE p.id = ?
  `);

  return stmt.get(id) as Product;
}

export function getProductsByCategory(categoriaId: number) {
  const stmt = db.prepare(`
    SELECT 
      p.*,
      c.nome AS categoria_nome
    FROM produto p
    LEFT JOIN categoria c ON c.id = p.categoria_id
    WHERE p.categoria_id = ? AND p.ativo = 1
  `);

  return stmt.all(categoriaId) as Product[];
}

export function getProductsBySeller(vendedorId: number) {
  const stmt = db.prepare(`
    SELECT 
      p.*, 
      c.nome as categoria_nome
    FROM produto p
    LEFT JOIN categoria c ON c.id = p.categoria_id
    WHERE p.vendedor_id = ?
  `);

  return stmt.all(vendedorId) as Product[];
}

export function decreaseStock(produtoId: number, quantidade: number) {
  return db.prepare(`
    UPDATE produto
    SET quantidade = quantidade - ?
    WHERE id = ? AND quantidade >= ?
  `).run(quantidade, produtoId, quantidade);
}