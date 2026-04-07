import { Router } from 'express';
import authRoutes from './authRoutes';
import protectedRoutes from './protectedRoutes';

const router = Router();

router.use(authRoutes);
router.use(protectedRoutes);

export default router;