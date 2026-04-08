import { Router } from 'express';
import { isAuthenticated } from '../middlewares/authMiddleware';
import { isAdmin, isVendedor, isComprador } from '../middlewares/roleMiddleware';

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

router.get('/admin-dashboard', isAdmin, (req, res) => {
  res.render('admin-dashboard');
});

router.get('/categories', (req, res) => res.render('categories'));
router.get('/product-details', (req, res) => res.render('product-details'));

export default router;