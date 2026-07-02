/*
  Warnings:

  - You are about to drop the column `atualizado_em` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `criado_em` on the `User` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "cpf" TEXT,
    "perfil" TEXT NOT NULL DEFAULT 'comprador',
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "email_validado" BOOLEAN NOT NULL DEFAULT false,
    "codigo_validacao" TEXT,
    "expiracao_codigo" DATETIME,
    "ultimo_acesso" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("ativo", "codigo_validacao", "cpf", "email", "email_validado", "expiracao_codigo", "id", "nome", "perfil", "senha", "ultimo_acesso") SELECT "ativo", "codigo_validacao", "cpf", "email", "email_validado", "expiracao_codigo", "id", "nome", "perfil", "senha", "ultimo_acesso" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_cpf_key" ON "User"("cpf");
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
