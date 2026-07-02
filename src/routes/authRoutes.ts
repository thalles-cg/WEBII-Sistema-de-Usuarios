import { Router } from 'express';

import {
  signup,
  verifyEmail,
  resendVerification,
  login,
  logout
} from '../controllers/UserController';

const router = Router();

router.get('/login', (req, res) => {
  res.render('login', {
    verify: req.query.verify,
    email: req.query.email
  });
});

router.post('/login', login);

router.get('/signup', (_req, res) => {
  res.render('signup');
});

router.post('/signup', signup);

router.post('/verify', verifyEmail);

router.post('/resend-code', resendVerification);

router.post('/logout', logout);

export default router;