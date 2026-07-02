import prisma from "../src/config/prisma";

async function main() {
  const categorias = [
    "Eletrônicos",
    "Informática",
    "Celulares",
    "Livros",
    "Roupas",
    "Casa",
    "Esportes",
    "Games",
    "Beleza",
    "Automotivo"
  ];

  for (const nome of categorias) {
    await prisma.category.upsert({
      where: { nome },
      update: {},
      create: { nome }
    });
  }
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });