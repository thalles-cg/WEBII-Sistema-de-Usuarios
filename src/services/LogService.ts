import prisma from '../config/prisma';

type CreateLogData = {
  userId?: number | null;
  metodo: string;
  rota: string;
  resumo?: string;
};

export async function createLog(data: CreateLogData) {
  return prisma.log.create({
    data: {
      userId: data.userId ?? null,
      metodo: data.metodo,
      rota: data.rota,
      resumo: data.resumo
    }
  });
}

export async function listAuditLogs() {
  return prisma.log.findMany({
    include: {
      User: {
        select: {
          nome: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    },
    take: 100
  });
}