/* authRoutes.js */
import express from 'express';

import {
    login,
    register,
    refreshToken,
    getMe
} from '../controllers/authController.js';

import { authenticate, authorize  } from '../middlewares/auth.js';

const router = express.Router();

router.post( "/login",  login );

router.post(
    "/register",
    authenticate,
    authorize(
        "main_admin",
        "admin"
    ),
    register
);

router.post( "/refresh", refreshToken );

router.get( "/me", authenticate, getMe );

export default router;