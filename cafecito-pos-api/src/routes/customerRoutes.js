/* customerRoutes.js */
import express from 'express';

import {
    authenticate,
    authorize
} from '../middlewares/auth.js';

import {
    getCustomers,
    getGeneralCustomer,
    getCustomerById,
    createCustomer,
    updateCustomer,
    deleteCustomer,
} from '../controllers/customerController.js';

const router = express.Router();

router.use( authenticate );

router.use(
    authorize(
        'main_admin',
        'admin',
        'cashier'
    )
);

router.get( '/', getCustomers );
router.get( '/general', getGeneralCustomer );
router.get( '/:id', getCustomerById );
router.post( '/', createCustomer );
router.put( '/:id', updateCustomer );
router.delete( '/:id', deleteCustomer );

export default router;