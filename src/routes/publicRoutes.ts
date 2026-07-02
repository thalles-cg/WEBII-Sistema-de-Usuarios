import { Router } from 'express';
import { homePage } from '../controllers/HomeController';
import { categoriesPage } from '../controllers/CategoryController';
import { productDetailsPage, sellerStorePage } from '../controllers/ProductController';

const router = Router();

router.get(['/', '/index'], homePage);
router.get('/categories', categoriesPage);
router.get('/product-details', productDetailsPage);
router.get('/seller/:id', sellerStorePage);

export default router;
