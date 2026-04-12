import { Router } from 'express';
import { isAuthenticated } from '../middlewares/authMiddleware';
import { isAdmin, isVendedor, isComprador } from '../middlewares/roleMiddleware';
import { adminUsers, deactivate, activate } from '../controllers/UserController';
import { productDetailsPage, createProductController, sellerDashboard } from '../controllers/ProductController';
import { categoriesPage } from '../controllers/CategoryController';
import { cartPage,addToCartController, removeFromCartController } from '../controllers/CartController';


const router = Router();

router.use(isAuthenticated);

router.get(['/', '/index'], (req, res) => {
  res.render('index', { user: req.session.user });
});

router.get('/orders', isComprador, (req, res) => res.render('orders'));

router.get('/seller-dashboard', isVendedor, sellerDashboard);

router.get('/categories', categoriesPage);
router.get('/product-details', productDetailsPage);

router.get('/cart', isComprador, cartPage);

router.get('/admin/users', isAdmin, adminUsers);

router.post('/admin/users/deactivate', isAdmin, deactivate);
router.post('/admin/users/activate', isAdmin, activate);

router.post('/cart/add', isComprador, addToCartController);
router.post('/cart/remove', isComprador, removeFromCartController);

router.post('/products/create', isVendedor, createProductController);

export default router;