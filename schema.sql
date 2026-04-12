CREATE TABLE IF NOT EXISTS usuario (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  senha TEXT NOT NULL,
  perfil TEXT CHECK(perfil IN ('admin', 'comprador', 'vendedor')) NOT NULL,
  ativo INTEGER CHECK(ativo IN (0, 1)) DEFAULT 1 NOT NULL,
  email_validado INTEGER CHECK(email_validado IN (0, 1)) DEFAULT 0 NOT NULL,
  codigo_validacao TEXT,
  expiracao_codigo DATETIME,
  criado_em DATETIME DEFAULT (datetime('now')),
  ultimo_acesso DATETIME
);

CREATE INDEX IF NOT EXISTS idx_usuario_email ON usuario(email);

CREATE TABLE IF NOT EXISTS logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER,
  metodo TEXT NOT NULL,
  rota TEXT NOT NULL,
  resumo TEXT,
  criado_em DATETIME DEFAULT (datetime('now')),
  FOREIGN KEY (usuario_id) REFERENCES usuario(id)
);


CREATE TABLE IF NOT EXISTS categoria (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS produto (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  descricao TEXT,
  preco REAL NOT NULL CHECK(preco > 0),
  quantidade INTEGER DEFAULT 0,
  categoria_id INTEGER,
  vendedor_id INTEGER,
  ativo INTEGER DEFAULT 1,
  criado_em DATETIME DEFAULT (datetime('now')),

  FOREIGN KEY (categoria_id) REFERENCES categoria(id),
  FOREIGN KEY (vendedor_id) REFERENCES usuario(id)
);

CREATE TABLE IF NOT EXISTS carrinho (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER,
  produto_id INTEGER,
  quantidade INTEGER DEFAULT 1,

  FOREIGN KEY (usuario_id) REFERENCES usuario(id),
  FOREIGN KEY (produto_id) REFERENCES produto(id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_cart_unique ON carrinho(usuario_id, produto_id);

CREATE TABLE IF NOT EXISTS pedido (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER,
  total REAL,
  status TEXT CHECK(status IN ('pendente', 'pago', 'enviado', 'entregue', 'cancelado')),
  criado_em DATETIME DEFAULT (datetime('now')),

  FOREIGN KEY (usuario_id) REFERENCES usuario(id)
);

CREATE TABLE IF NOT EXISTS pedido_item (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER,
  produto_id INTEGER,
  quantidade INTEGER,
  preco REAL,

  FOREIGN KEY (pedido_id) REFERENCES pedido(id),
  FOREIGN KEY (produto_id) REFERENCES produto(id)
);