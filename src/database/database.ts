import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.db');

let db: Database.Database;

try {
  db = new Database(dbPath, { timeout: 3000 });

  db.pragma('journal_mode = WAL');

  const schemaPath = path.join(process.cwd(), 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  db.exec(schema);

  console.log('Banco de dados conectado e schema aplicado com sucesso!');
} catch (error: any) {
  if (error.code === 'ENOENT') {
    console.error('Erro: schema.sql não encontrado na raiz do projeto.');
  } else if (error.message.includes('busy')) {
    console.error('Erro: Banco de dados está travado.');
  } else {
    console.error('Erro crítico ao iniciar o banco:', error.message);
  }

  process.exit(1);
}

export default db;