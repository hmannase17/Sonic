import express from 'express';
const router = express.Router();

import {validateLogin, validateSignUp} from '../validators/auth.validator.js';
// import {authenticateUser } from '../middlewares/auth.middleware.js';
import {login, signup} from '../controllers/auth.controller.js';
// import {login, signup, logout, getCurrentUser} from '../controllers/auth.controller.js';

router.post('/login', validateLogin, login);
router.post('/signup', validateSignUp, signup);

// Protected routes
// router.post('/logout', authenticateUser, logout);
// router.get('/me', authenticateUser, getCurrentUser);

export default router;