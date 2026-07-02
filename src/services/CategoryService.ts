import prisma from "../config/prisma";

export async function listCategories() {
  return prisma.category.findMany({
    orderBy: {
      nome: "asc"
    }
  });
}