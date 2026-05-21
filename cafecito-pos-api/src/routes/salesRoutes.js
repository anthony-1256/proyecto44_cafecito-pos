/* salesRoutes.js */
import express from 'express';

import {
    authenticate,
    authorize
} from '../middlewares/auth.js';

import {
    createSale,
    getSaleById
} from '../controllers/saleController.js';

const router = express.Router();

router.use( authenticate );

router.use(
    authorize(
        'main_admin',
        'admin',
        'cashier'
    )
);

router.post(
    '/',
    createSale
);

router.get(
    '/:id',
    getSaleById
);

export default router;