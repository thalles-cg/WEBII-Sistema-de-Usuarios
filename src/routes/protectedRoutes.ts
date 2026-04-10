import { Router } from 'express';
import { isAuthenticated } from '../middlewares/authMiddleware';
import { isAdmin, isVendedor, isComprador } from '../middlewares/roleMiddleware';
import { adminUsers, deactivate, activate } from '../controllers/UserController';
import { productDetailsPage } from '../controllers/ProductController';
import { categoriesPage } from '../controllers/CategoryController';

const router = Router();

router.use(isAuthenticated);

router.get(['/', '/index'], (req, res) => {
  res.render('index', { user: req.session.user });
});

router.get('/cart', isComprador, (req, res) => res.render('cart'));
router.get('/orders', isComprador, (req, res) => res.render('orders'));

router.get('/seller-dashboard', isVendedor, (req, res) => {
  res.render('seller-dashboard');
});

router.get('/categories', (req, res) => res.render('categories'));
router.get('/product-details', (req, res) => res.render('product-details'));

router.get('/admin/users', isAdmin, adminUsers);

router.post('/admin/users/deactivate', isAdmin, deactivate);
router.post('/admin/users/activate', isAdmin, activate);

router.get('/categories', categoriesPage);
router.get('/product-details', productDetailsPage);

export default router;