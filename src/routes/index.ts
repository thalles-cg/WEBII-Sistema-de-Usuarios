import { Router } from 'express';
import { signup } from '../controllers/UserController';

const router = Router();

router.get(['/', '/index'], (req, res) => res.render('index'));
router.get('/categories', (req, res) => res.render('categories'));
router.get('/orders', (req, res) => res.render('orders'));
router.get('/seller-dashboard', (req, res) => res.render('seller-dashboard'));
router.get('/admin-dashboard', (req, res) => res.render('admin-dashboard'));
router.get('/login', (req, res) => res.render('login'));
router.get('/product-details', (req, res) => res.render('product-details'));
router.get('/cart', (req, res) => res.render('cart'));
router.get('/signup', (req, res) => res.render('signup'));
router.post('/signup', signup);

export default router;