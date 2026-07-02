import prisma from '../config/prisma';
import { AppError } from '../errors/AppError';
import { getCartByUser } from '../services/CartService';
import { listComments } from '../services/CommentService';
import { getSellerPublicProfile } from '../services/UserService';
import fs from "node:fs/promises";

type CreateProductInput = {
  nome: string;
  descricao?: string;
  categoriaId: number;
  preco: number;
  quantidade?: number;
  images?: string[];
};

type CreateReviewInput = {
  rating: number;
  comment?: string;
  imageUrl?: string;
};

export async function createProductService(
  data: CreateProductInput,
  user: any
) {
  if (user.perfil !== "vendedor") {
    throw new AppError(
      "Apenas vendedores podem cadastrar produtos",
      403
    );
  }

  if (!data.nome || !data.preco) {
    throw new AppError(
      "Nome e preço são obrigatórios",
      400
    );
  }

  const categoria = await prisma.category.findUnique({
    where: {
      id: data.categoriaId
    }
  });

  if (!categoria) {
    throw new AppError(
      "Categoria inválida",
      400
    );
  }

  return prisma.product.create({
    data: {
      name: data.nome,
      description: data.descricao || "",
      categoryId: data.categoriaId,
      price: Number(data.preco),
      stock: Number(data.quantidade || 0),
      userId: user.id,
      images: {
        create: (data.images || []).map((url, index) => ({
          url,
          isMain: index === 0
        }))
      }
    },
    include: {
      images: true,
      category: true
    }
  });
}

export async function listProducts() {
  return prisma.product.findMany({
    include: {
      category: true,
      User: {
        select: {
          id: true,
          nome: true
        }
      },
      images: true
    }
  });
}

export async function getProductDetails(id: number, userId?: number) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      User: {
        select: {
          id: true,
          nome: true
        }
      },
      images: true,
      reviews: {
        include: {
          User: {
            select: {
              nome: true
            }
          }
        },
        orderBy: {
          createdAt: "desc"
        }
      }
    }
  });

  if (!product) {
    throw new AppError(
      "Produto não encontrado",
      404
    );
  }

  const comments = await listComments(id);
  const sellerProfile = await getSellerPublicProfile(product.userId);

  const totalCurtidasComentarios = comments.reduce(
    (total, comment) => total + comment.likes.length,
    0
  );

  const mainImage = product.images.find(img => img.isMain) || product.images[0] || null;

  const mediaAvaliacoes = product.reviews.length > 0 ? product.reviews.reduce(
    (acc, review) => acc + review.rating, 0
  ) / product.reviews.length : 0;

  let canReview = false;

  if (userId) {
    const jaAvaliou = await prisma.review.findFirst({
      where: {
        userId,
        productId: id
      }
    });

    const comprou = await prisma.order.findFirst({
      where: {
        userId,
        items: {
          some: {
            productId: id
          }
        }
      }
    });

    canReview = !!comprou && !jaAvaliou;
  }

  return {
    ...product,
    mainImage,
    comments,
    sellerProfile,
    totalCurtidasComentarios,
    mediaAvaliacoes,
    totalAvaliacoes: product.reviews.length,
    canReview
  };
}

export async function listProductsByCategory(
  categoriaId: number
) {
  return prisma.product.findMany({
    where: {
      categoryId: categoriaId
    },

    include: {
      category: true,
      images: true
    }
  });
}

export async function listProductsBySeller(
  userId: number
) {
  return prisma.product.findMany({
    where: {
      userId
    },

    include: {
      category: true,
      images: true
    }
  });
}

export async function getAvailableStock(produtoId: number, userId: number) {
  const produto = await prisma.product.findUnique({
    where: { id: produtoId }
  });

  if (!produto) {
    throw new AppError('Produto não encontrado', 404);
  }

  const carrinho = await getCartByUser(userId);

  const itemNoCarrinho = carrinho.find(
    (item: any) => item.productId === produtoId
  );

  const quantidadeNoCarrinho = itemNoCarrinho?.quantity || 0;

  return produto.stock - quantidadeNoCarrinho;
}

export async function listSellerProducts(
  userId: number
) {
  return prisma.product.findMany({
    where: {
      userId
    },

    include: {
      category: true,
      images: true
    },

    orderBy: {
      id: "desc"
    }
  });
}

export async function getProductById(id: number) {
  const produto = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      images: true
    }
  });

  if (!produto) {
    throw new AppError("Produto não encontrado", 404);
  }

  return produto;
}

export async function updateProduct(
  id: number,
  data: any,
  userId: number,
  imageUrls: string[]
) {
  const produto = await getProductById(id);

  if (produto.userId !== userId) {
    throw new AppError(
      "Você não pode editar este produto",
      403
    );
  }

  return prisma.product.update({
    where: {
      id
    },
    data: {
      name: data.nome,
      description: data.descricao,
      price: Number(data.preco),
      stock: Number(data.quantidade),
      categoryId: Number(data.categoria_id),
      ...(imageUrls.length > 0 && {
        images: {
          create: imageUrls.map((url, index) => ({
            url,
            isMain: produto.images.length === 0 && index === 0
          }))
        }
      })
    },

    include: {
      images: true
    }
  });
}

export async function deleteProduct(
  id: number,
  userId: number
) {
  const produto = await getProductById(id);

  if (produto.userId !== userId) {
    throw new AppError(
      "Você não pode excluir este produto",
      403
    );
  }

  await prisma.product.delete({
    where: { id }
  });
}

export async function createReview(
  productId: number,
  userId: number,
  data: CreateReviewInput
) {

  const produto = await prisma.product.findUnique({
    where: {
      id: productId
    }
  });

  if (!produto) {
    throw new AppError(
      "Produto não encontrado",
      404
    );
  }

  const pedido = await prisma.order.findFirst({
    where: {
      userId,
      items: {
        some: {
          productId
        }
      }
    }
  });

  if (!pedido) {
    throw new AppError(
      "Você só pode avaliar produtos comprados",
      403
    );
  }

  const reviewExistente = await prisma.review.findFirst({
    where: {
      userId,
      productId
    }
  });

  if (reviewExistente) {
    throw new AppError(
      "Você já avaliou este produto",
      400
    );
  }

  if (data.rating < 1 || data.rating > 5) {
    throw new AppError(
      "A nota deve estar entre 1 e 5",
      400
    );
  }

  return prisma.review.create({
    data: {
      rating: data.rating,
      comment: data.comment,
      imageUrl: data.imageUrl,
      userId,
      productId
    }
  });
}

export async function deleteProductImage(
  imageId: number,
  userId: number
) {

  const image = await prisma.productImage.findUnique({
    where: {
      id: imageId
    },
    include: {
      Product: {
        include: {
          images: true
        }
      }
    }
  });

  if (!image) {
    throw new AppError(
      "Imagem não encontrada",
      404
    );
  }

  if (image.Product.userId !== userId) {
    throw new AppError(
      "Você não pode excluir esta imagem",
      403
    );
  }

  if (image.Product.images.length === 1) {
    throw new AppError(
      "O produto deve possuir pelo menos uma imagem",
      400
    );
  }

  const imagePath = `.${image.url}`;

  try {
    await fs.unlink(imagePath);
  } catch {
  }

  await prisma.productImage.delete({
    where: {
      id: imageId
    }
  });

  if (image.isMain) {
    const novaPrincipal = await prisma.productImage.findFirst({
      where: {
        productId: image.productId
      }
    });

    if (novaPrincipal) {
      await prisma.productImage.update({
        where: {
          id: novaPrincipal.id
        },
        data: {
          isMain: true
        }
      });
    }
  }
}

export async function getReviewById(
  reviewId: number
) {
  const review = await prisma.review.findUnique({
    where: {
      id: reviewId
    }
  });
  if (!review) {
    throw new AppError(
      "Avaliação não encontrada",
      404
    );
  }
  return review;
}

export async function updateReview(
  reviewId: number,
  userId: number,
  data: CreateReviewInput
) {
  const review = await getReviewById(reviewId);

  if (review.userId !== userId) {
    throw new AppError(
      "Você não pode editar esta avaliação",
      403
    );
  }

  return prisma.review.update({
    where: {
      id: reviewId
    },
    data: {
      rating: data.rating,
      comment: data.comment,
      ...(data.imageUrl && {
        imageUrl: data.imageUrl
      })
    }
  });
}

export async function setMainProductImage(
  imageId: number,
  userId: number
) {
  const image = await prisma.productImage.findUnique({
    where: { id: imageId },
    include: { Product: true }
  });

  if (!image) {
    throw new AppError("Imagem não encontrada", 404);
  }

  if (image.Product.userId !== userId) {
    throw new AppError("Você não pode alterar esta imagem", 403);
  }

  await prisma.$transaction([
    prisma.productImage.updateMany({
      where: { productId: image.productId },
      data: { isMain: false }
    }),
    prisma.productImage.update({
      where: { id: imageId },
      data: { isMain: true }
    })
  ]);
}

export async function deleteReview(
  reviewId: number,
  userId: number,
  userPerfil?: string
) {

  const review = await getReviewById(reviewId);

  if (review.userId !== userId && userPerfil !== "admin") {
    throw new AppError(
      "Você não pode excluir esta avaliação",
      403
    );
  }

  if (review.imageUrl) {
    try{
      await fs.unlink(`.${review.imageUrl}`);
    }catch{}
  }
  await prisma.review.delete({
    where:{
      id:reviewId
    }
  });
}