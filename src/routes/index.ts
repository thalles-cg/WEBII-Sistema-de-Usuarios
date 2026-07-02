import { Router } from 'express';
import authRoutes from './authRoutes';
import publicRoutes from './publicRoutes';
import protectedRoutes from './protectedRoutes';

const router = Router();

router.use(authRoutes);
router.use(publicRoutes);
router.use(protectedRoutes);

export default router;