/* productRoutes.js */
import express from 'express';
import {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    createProductsBulk,
    toggleActive
} from '../controllers/productController.js';

import {
    authenticate,
    authorize
} from '../middlewares/auth.js';

const router = express.Router();

router.use( authenticate );

router.get(
    "/",
    authorize( 'main_admin', 'admin', 'cashier' ),
    getProducts
);

router.post(
    "/",
    authorize( 'main_admin', 'admin' ),
    createProduct
);

router.post(
    "/bulk",
    authorize( 'main_admin', 'admin' ),
    createProductsBulk
);

router.put(
    "/:id",
    authorize( 'main_admin', 'admin' ),
    updateProduct
);

router.delete(
    "/:id",
    authorize( 'main_admin', 'admin' ),
    deleteProduct
);

router.patch(
    '/:id/toggle',
    authorize( 'main_admin', 'admin' ),
    toggleActive
);

export default router;