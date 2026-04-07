import { Router } from 'express';
import { isAuthenticated } from '../middlewares/authMiddleware';

const router = Router();

router.use(isAuthenticated);

router.get(['/', '/index'], (req, res) => {
  res.render('index', { user: req.session.user });
});

router.get('/categories', (req, res) => res.render('categories'));
router.get('/orders', (req, res) => res.render('orders'));
router.get('/seller-dashboard', (req, res) => res.render('seller-dashboard'));
router.get('/admin-dashboard', (req, res) => res.render('admin-dashboard'));
router.get('/product-details', (req, res) => res.render('product-details'));
router.get('/cart', (req, res) => res.render('cart'));

export default router;