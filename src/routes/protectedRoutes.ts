import { Router } from 'express';
import { isAuthenticated } from '../middlewares/authMiddleware';
import { isAdmin, isVendedor, isComprador } from '../middlewares/roleMiddleware';
import { 
  adminUsers, 
  deactivate, 
  activate, 
  buyerProfilePage, 
  saveBuyerProfileController,
  sellerProfilePage,
  saveSellerProfileController 
} from '../controllers/UserController';
import { 
  createProductController, 
  sellerDashboardPage, 
  newProductPage,
  editProductPage,
  saveEditProductController,
  deleteProductController,
  deleteProductImageController,
  setMainImageController,
  createReviewController,
  saveEditReviewController,
  deleteReviewController
} from '../controllers/ProductController';
import {
  createCommentController,
  updateCommentController,
  deleteCommentController
} from '../controllers/CommentController';
import { toggleCommentLikeController } from '../controllers/CommentLikeController';
import { cartPage, addToCartController, removeFromCartController } from '../controllers/CartController';
import { checkoutController, ordersPage, updateOrderStatusController } from '../controllers/OrderController';

const router = Router();

router.use(isAuthenticated);

router.get('/cart', isComprador, cartPage);
router.post('/cart/add', isComprador, addToCartController);
router.post('/cart/remove', isComprador, removeFromCartController);
router.post('/checkout', isComprador, checkoutController);

router.get('/orders', ordersPage);
router.post("/orders/:id/status", isVendedor, updateOrderStatusController);

router.get('/profile/buyer', isComprador, buyerProfilePage);
router.post('/profile/buyer', isComprador, saveBuyerProfileController);

router.get("/profile/seller", isVendedor, sellerProfilePage);
router.post("/profile/seller", isVendedor, saveSellerProfileController);

router.get('/seller-dashboard', isVendedor, sellerDashboardPage);

router.get('/products/new', isVendedor, newProductPage);
router.post('/products/create', isVendedor, createProductController);

router.get("/products/:id/edit", isVendedor, editProductPage);
router.post("/products/:id/edit", isVendedor, saveEditProductController);
router.post("/products/:id/delete", isVendedor, deleteProductController);

router.post("/products/images/:imageId/delete", isVendedor, deleteProductImageController);
router.post("/products/images/:imageId/set-main", isVendedor, setMainImageController);

router.post("/products/:id/review", createReviewController);
router.post("/reviews/:id/edit", saveEditReviewController);
router.post("/reviews/:id/delete", deleteReviewController);

router.post("/comments/create", createCommentController);
router.post("/comments/update", updateCommentController);
router.post("/comments/delete", deleteCommentController);
router.post("/comments/:id/like", toggleCommentLikeController);

router.get('/admin/users', isAdmin, adminUsers);
router.post('/admin/users/deactivate', isAdmin, deactivate);
router.post('/admin/users/activate', isAdmin, activate);

export default router;
