# MarketMVP — Sistema de Usuários (Trabalho II)

Marketplace evoluído a partir do Trabalho I e Aula 08, com perfis completos de comprador e vendedor, múltiplas fotos por produto, comentários com curtidas e moderação.

## Requisitos

- Node.js 18+
- npm

## Instalação e execução

```bash
# Instalar dependências
npm install

# Gerar cliente Prisma e aplicar migrations
npx prisma generate
npx prisma migrate deploy

# (Opcional) Popular categorias de produtos
npx ts-node prisma/seed.ts

# Criar arquivo .env na raiz do projeto
# SESSION_SECRET=sua_chave_secreta_aqui
# PORT=5000

# Executar em modo desenvolvimento
npm run dev
```

Acesse: `http://localhost:5000`

## Usuários de teste

Crie contas pela tela de cadastro (`/signup`) escolhendo o perfil desejado. Após o cadastro, valide o e-mail com o código enviado (consulte o banco via Prisma Studio em desenvolvimento).

| Perfil    | Como criar                          |
|-----------|-------------------------------------|
| Comprador | Cadastro com perfil "comprador"     |
| Vendedor  | Cadastro com perfil "vendedor"      |
| Admin     | Inserir manualmente no banco SQLite |

Para criar um admin via Prisma Studio:

```bash
npx prisma studio
```

Altere o campo `perfil` de um usuário existente para `admin`.

## Funcionalidades implementadas

### Autenticação e perfis
- Login, cadastro e validação de e-mail
- Controle de acesso por perfil: **admin**, **comprador**, **vendedor**

### Perfil do comprador (`/profile/buyer`)
- Telefone, endereço completo, cidade, estado, CEP e forma de pagamento preferencial
- Edição restrita ao próprio usuário
- Validação no backend (CEP, telefone, UF, forma de pagamento)

### Perfil do vendedor (`/profile/seller`)
- Nome da loja, descrição, telefone, cidade, estado e categorias/tipos de produto
- Perfil público em `/seller/:id` visível sem login
- Produtos associados ao vendedor responsável

### Produtos
- Cadastro com até 3 imagens por produto
- Imagem principal configurável na edição
- Página de detalhes com galeria, informações do vendedor e estoque

### Comentários (`/product-details?id=`)
- Apenas usuários autenticados podem comentar
- Foto opcional no comentário
- Autor pode editar/excluir; admin pode moderar (excluir)
- Ordenados por data, com autor e horário visíveis

### Curtidas nos comentários
- Um usuário pode curtir cada comentário no máximo uma vez
- Curtida pode ser removida (toggle)
- Contagem exibida em cada comentário
- Constraint `@@unique([userId, commentId])` no banco garante unicidade

### Navegação pública
- Home, categorias, detalhes do produto e loja do vendedor acessíveis sem login
- Carrinho, checkout, perfis e painéis exigem autenticação

## Regras de comentário e curtida

1. **Comentar**: requer login. Comentário vinculado ao autor e ao produto, com data/hora automática.
2. **Foto**: opcional; aceita JPG, PNG, WEBP ou GIF (máx. 5 MB).
3. **Editar/excluir**: apenas o autor do comentário. Admin pode excluir qualquer comentário.
4. **Curtir**: requer login. Cada par usuário+comentário é único no banco (`CommentLike`).
5. **Remover curtida**: clicar novamente no botão de curtida (toggle).
6. **Total de curtidas**: soma exibida no topo da seção de comentários na página do produto.

## Estrutura do projeto

```
src/
  controllers/   # Rotas HTTP
  services/      # Regras de negócio
  routes/        # Definição de rotas (públicas e protegidas)
  views/         # Templates EJS
  middlewares/   # Autenticação, roles, logs
  config/        # Prisma, upload de imagens
prisma/
  schema.prisma  # Modelos do banco
  migrations/    # Histórico de migrations
```

## Scripts disponíveis

| Comando        | Descrição                    |
|----------------|------------------------------|
| `npm run dev`  | Servidor com hot-reload      |
| `npm run build`| Compila TypeScript           |
| `npm start`    | Executa build de produção    |
