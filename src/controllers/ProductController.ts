import { Request, Response, NextFunction } from 'express';
import { 
  getProductDetails,
  createProductService,
  listProductsBySeller,
  getAvailableStock,
  listSellerProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  deleteProductImage,
  createReview,
  getReviewById,
  updateReview,
  deleteReview,
  setMainProductImage
} from '../services/ProductService';
import {
  getLocalProductImageUrl,
  productImageUpload,
  reviewImageUpload,
  removeLocalProductImage,
  maxImagesPerProduct
} from "../config/upload";
import { getSellerProfile, getSellerPublicProfile } from "../services/UserService";
import { listCategories } from "../services/CategoryService";
import { getSellerCategoriesLabel } from "../constants/product-categories";
import { AppError } from '../errors/AppError';

export async function productDetailsPage(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.query.id);

    const produto = await getProductDetails(Number(id), req.session.user?.id);

    const userId = req.session.user?.id;

    const availableStock = userId
      ? await getAvailableStock(produto.id, userId)
      : produto.stock;

    res.render('product-details', {
      produto,
      availableStock,
      sellerCategoriesLabel: produto.sellerProfile
        ? getSellerCategoriesLabel(produto.sellerProfile.categorias)
        : null
    });

  } catch (error: any) {
    next(error);
  }
}

export async function createProductController(req: Request, res: Response, next: NextFunction) {
  productImageUpload.array("images", maxImagesPerProduct)(req, res, async (error: any) => {
    if (error) {
      return res.redirect(`/seller-dashboard?error=${error.message}`);
    }

    try {
      const { nome, descricao, categoria_id, preco, quantidade } = req.body;

      if (!nome || !descricao || !categoria_id || !preco) {
        const files = (req.files as Express.Multer.File[]) || [];

        for (const file of files) {
          await removeLocalProductImage(file);
        }
        
        return res.redirect('/seller-dashboard?error=Preencha todos os campos');
      }

      const files = (req.files as Express.Multer.File[]) || [];

      const imageUrls = files.map(file =>
        getLocalProductImageUrl(file)
      );

      if (imageUrls.length > maxImagesPerProduct) {
        for (const file of files) {
          await removeLocalProductImage(file);
        }

        return res.redirect(
          `/seller-dashboard?error=O produto pode possuir no máximo ${maxImagesPerProduct} imagens.`
        );
      }

      await createProductService(
        {
          nome,
          descricao,
          categoriaId: Number(categoria_id),
          preco: Number(preco),
          quantidade: Number(quantidade || 0),
          images: imageUrls
        },
        req.session.user
      );

      return res.redirect('/seller-dashboard?success=Produto criado');

    } catch (error: any) {
      const files = (req.files as Express.Multer.File[]) || [];

      for (const file of files) {
        await removeLocalProductImage(file);
      }
      next(error);
    }
  });
}

export async function sellerDashboardPage(req: Request, res: Response, next: NextFunction) {
  try {
    const { q } = req.query;
    
    const user = req.session.user;
    const perfil = await getSellerProfile(user!.id);
    let produtos = await listProductsBySeller(user!.id);

    if (q){
      produtos = produtos.filter(p =>
        p.name.toLowerCase().includes(String(q).toLowerCase())
      );
    }

    res.render('seller-dashboard', {
      produtos,
      perfil,
      query: q || ''
    });

  } catch (error: any) {
    next(error);
  }
}

export async function newProductPage(req: Request, res: Response, next: NextFunction) {
  try {
    const categorias = await listCategories();

    res.render('create-product', {
      categorias
    });
  } catch (error: any) {
    next(error);
  }
}

export async function sellerStorePage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const sellerId = Number(req.params.id);

    const perfil = await getSellerPublicProfile(sellerId);

    if (!perfil) {
      throw new AppError(
        "Loja não encontrada",
        404
      );
    }

    const produtos =
      await listSellerProducts(sellerId);

    res.render("seller-store", {
      perfil,
      produtos,
      categoriaLabel: getSellerCategoriesLabel(perfil.categorias)
    });

  } catch (error) {
    next(error);
  }
}

export async function saveEditProductController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  productImageUpload.array("images", maxImagesPerProduct)(req, res, async (error: any) => {

    if (error) {
      return res.redirect(`/products/${req.params.id}/edit?error=${error.message}`);
    }

    try {

      const id = Number(req.params.id);

      const files = (req.files as Express.Multer.File[]) || [];

      const imageUrls = files.map(file =>
        getLocalProductImageUrl(file)
      );

      const produto = await getProductById(id);

      if (produto.images.length + imageUrls.length > maxImagesPerProduct) {

        for (const file of files) {
          await removeLocalProductImage(file);
        }

        return res.redirect(
          `/products/${id}/edit?error=O produto pode possuir no máximo ${maxImagesPerProduct} imagens.`
        );
      }

      await updateProduct(
        id,
        req.body,
        req.session.user!.id,
        imageUrls
      );

      res.redirect("/seller-dashboard");

    } catch (error) {

      const files =
        (req.files as Express.Multer.File[]) || [];

      for (const file of files) {
        await removeLocalProductImage(file);
      }

      next(error);
    }
  });
}

export async function editProductPage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);

    const produto = await getProductById(id);

    if (produto.userId !== req.session.user!.id) {
      throw new AppError("Produto não pertence ao vendedor", 403);
    }

    const categorias = await listCategories();

    res.render("edit-product", {
      produto,
      categorias
    });

  } catch (error) {
    next(error);
  }
}

export async function deleteProductController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = Number(req.params.id);

    await deleteProduct(
      id,
      req.session.user!.id
    );

    res.redirect("/seller-dashboard");

  } catch (error) {
    next(error);
  }
}

export async function deleteProductImageController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    await deleteProductImage(
      Number(req.params.imageId),
      req.session.user!.id
    );

    res.redirect("back");

  } catch (error) {
    next(error);
  }
}

export async function createReviewController(
  req: Request,
  res: Response,
  next: NextFunction
) {

  reviewImageUpload.single("image")(req, res, async (error: any) => {

    if (error) {
      return res.redirect(`/product-details?id=${req.params.id}`);
    }

    try {

      const productId = Number(req.params.id);
      const userId = req.session.user!.id;

      const { rating, comment } = req.body;

      let imageUrl: string | undefined;

      if (req.file) {
        imageUrl = getLocalProductImageUrl(req.file);
      }

      await createReview(
        productId,
        userId,
        {
          rating: Number(rating),
          comment,
          imageUrl
        }
      );
      res.redirect(`/product-details?id=${productId}`);

    } catch (error) {
      if (req.file) {
        await removeLocalProductImage(req.file);
      }
      next(error);
    }
  });
}

export async function saveEditReviewController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  reviewImageUpload.single("image")(
    req,
    res,
    async (error: any) => {
      if (error) {
        return next(error);
      }
      try {
        let imageUrl;
        if (req.file) {
          imageUrl =
            getLocalProductImageUrl(
              req.file
            );
        }
        await updateReview(
          Number(req.params.id),
          req.session.user!.id,
          {
            rating: Number(
              req.body.rating
            ),
            comment:
              req.body.comment,
            imageUrl
          }
        );
        res.redirect(
          `/product-details?id=${req.body.productId}`
        );
      } catch (error) {
        next(error);
      }
    }
  );
}

export async function setMainImageController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    await setMainProductImage(
      Number(req.params.imageId),
      req.session.user!.id
    );

    res.redirect("back");
  } catch (error) {
    next(error);
  }
}

export async function deleteReviewController(
  req:Request,
  res:Response,
  next:NextFunction
){
  try{
    const review = await getReviewById(Number(req.params.id));

    await deleteReview(
      review.id,
      req.session.user!.id,
      req.session.user!.perfil
    );
    res.redirect(`/product-details?id=${review.productId}`);

  } catch (error){
    next(error);
  }
}