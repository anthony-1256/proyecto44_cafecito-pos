/* index.js */
import express from 'express';
import customerRoutes from './customerRoutes.js';
import productRoutes from './productRoutes.js';
import salesRoutes from './salesRoutes.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';

const router= express.Router();

router.use( '/customers', customerRoutes );
router.use( '/products', productRoutes );
router.use( '/sales', salesRoutes );
router.use( '/auth', authRoutes );
router.use( '/users', userRoutes );

export default router;