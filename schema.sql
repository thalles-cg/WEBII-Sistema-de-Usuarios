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
  criado_em DATETIME DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_usuario_email ON usuario(email);

UPDATE usuario SET ativo = 1 WHERE perfil = 'admin';

CREATE TABLE IF NOT EXISTS logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER,
  metodo TEXT NOT NULL,
  rota TEXT NOT NULL,
  resumo TEXT,
  criado_em DATETIME DEFAULT (datetime('now')),
  FOREIGN KEY (usuario_id) REFERENCES usuario(id)
);