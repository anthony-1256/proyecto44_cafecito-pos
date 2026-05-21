/* userRoutes.js */
import express from 'express';
import {
    authenticate,
    authorize
} from '../middlewares/auth.js';

import {
    getUsers,
    createUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
    updatePassword
} from '../controllers/userController.js';

const router = express.Router();

router.use( authenticate );

router.get(
    '/',
    authorize('main_admin', 'admin'),
    getUsers
);

router.post(
    '/',
    authorize('main_admin', 'admin'),
    createUser
);

router.put(
    '/:id',
    authorize('main_admin'),
    updateUser
);

router.delete(
    '/:id',
    authorize('main_admin'),
    deleteUser
);

router.patch(
    '/:id/toggle',
    authorize('main_admin', 'admin'),
    toggleUserStatus
);

router.patch(
    '/:id/password',
    authorize( 'main_admin'),
    updatePassword);

export default router;