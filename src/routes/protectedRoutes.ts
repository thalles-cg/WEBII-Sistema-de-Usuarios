import { Router } from 'express';
import { isAuthenticated } from '../middlewares/authMiddleware';
import { isAdmin, isVendedor, isComprador } from '../middlewares/roleMiddleware';
import { adminUsers, deactivate, activate } from '../controllers/UserController';
import { productDetailsPage, createProductController, sellerDashboardPage } from '../controllers/ProductController';
import { categoriesPage } from '../controllers/CategoryController';
import { cartPage,addToCartController, removeFromCartController } from '../controllers/CartController';
import { getAllCategories } from '../models/CategoryModel';
import { homePage } from '../controllers/HomeController';
import { checkoutController, ordersPage } from '../controllers/OrderController';

const router = Router();

router.use(isAuthenticated);

router.get(['/', '/index'], homePage);

router.get('/orders', isAuthenticated, ordersPage);
router.post('/checkout', isComprador, checkoutController);

router.get('/seller-dashboard', isVendedor, sellerDashboardPage);

router.get('/categories', categoriesPage);
router.get('/product-details', productDetailsPage);

router.get('/cart', isComprador, cartPage);

router.get('/admin/users', isAdmin, adminUsers);

router.post('/admin/users/deactivate', isAdmin, deactivate);
router.post('/admin/users/activate', isAdmin, activate);

router.post('/cart/add', isComprador, addToCartController);
router.post('/cart/remove', isComprador, removeFromCartController);

router.post('/products/create', isVendedor, createProductController);

router.get('/products/new', isVendedor, (req, res) => {
  
  const categorias = getAllCategories();
  
  res.render('create-product', {
    user: req.session.user,
    categorias
  });
});

export default router;