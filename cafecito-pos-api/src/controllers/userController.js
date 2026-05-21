/* userController.js */
import User from '../models/User.js';
import bcrypt from 'bcrypt';

/* CAN MANAGE USERS */
const canManageUsers = ( currentUserRole, targetRole ) => {
    if ( currentUserRole === 'main_admin' ) return true;

    if ( currentUserRole === 'admin' ) {
        return targetRole === 'cashier';
    }

    return false;
}; /* end canManageUsers */

/* GET USERS */
export const getUsers = async (req, res, next ) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = '',
            role,
            sortField = 'createdAt',
            sortDirection = 'desc'
        } = req.query;

        const query = {};

        if (search) {
            query.$or = [
                { name: new RegExp(search, 'i') },
                { email: new RegExp(search, 'i') }
            ];
        }

        if (role) {
            query.role = role;
        }

        const skip = (page - 1) * limit;

        const sort = {
            [ sortField ]: sortDirection === 'asc' ? 1 : -1
        };

        const users = await User.find(query)
            .select('-password')
            .skip(skip)
            .limit(parseInt(limit))
            .sort( sort );

        const total = await User.countDocuments(query);

        return res.status(200).json({
            success: true,
            data: users,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / limit)
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error fetching users'
        });
    }
}; /* end getUsers */

/* ➕ CREATE USER */
export const createUser = async (req, res, next ) => {
    try {
        const currentUser = req.user; // middleware auth

        if (!currentUser) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        const { name, email, password, role } = req.body;

        if (!canManageUsers(currentUser.role, role)) {
        return res.status(403).json({
            success: false,
            message: 'Not allowed to create this role'
        });
        }

        const existingUser = await User.findOne({ email });

        if (existingUser) {
        return res.status(400).json({
            success: false,
            message: 'User already exists'
        });
        }

        const user = await User.create({
            name,
            email,
            password,
            role
        });

        return res.status(201).json({
            success: true,
            data: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        console.error('💥 ERROR CREATE USER:', error);
        
        return res.status(500).json({
            success: false,
            message: 'Error creating user'
        });
    }
}; /* end createUser */

/* ✏️ UPDATE USER */
export const updateUser = async (req, res, next ) => {
    try {
        const currentUser = req.user;

        if (!currentUser) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        const { id } = req.params;
        const { name, email, password, role } = req.body;

        const userToUpdate = await User.findById(id);

        if (!userToUpdate) {
        return res.status(404).json({
            success: false,
            message: 'User not found'
        });
        }

        if (!canManageUsers(currentUser.role, userToUpdate.role)) {
        return res.status(403).json({
            success: false,
            message: 'Not allowed to update this user'
        });
        }

        if (name) userToUpdate.name = name;
        if (email) userToUpdate.email = email;
        if (role && canManageUsers(currentUser.role, role)) {
        userToUpdate.role = role;
        }

        if (password) {            
            userToUpdate.password = password;
        }

        await userToUpdate.save();

        return res.status(200).json({
            success: true,
            data: {
                _id: userToUpdate._id,
                name: userToUpdate.name,
                email: userToUpdate.email,
                role: userToUpdate.role,
                isActive: userToUpdate.isActive
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error updating user'
        });
    }
}; /* end updateUser */

/* 🗑️ DELETE USER */
export const deleteUser = async ( req, res, next ) => {

    try {
        const currentUser = req.user;

        if (!currentUser) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        const { id } = req.params;

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
        });
        }

        if (!canManageUsers(currentUser.role, user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Not allowed to delete this user'
            });
        }

        await User.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            data: {
                _id: id
            },
            message: 'User deleted'
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error deleting user'
        });
    }

}; /* end deleteUser */

/* TOGGLE USER STATUS */
export const toggleUserStatus = async ( req, res, next ) => {
    try {
        const currentUser = req.user;

        if (!currentUser) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        const { id } = req.params;

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (!canManageUsers(currentUser.role, user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Not allowed to modify this user'
            });
        }

        user.isActive = !user.isActive;

        await user.save();

        return res.status(200).json({
            success: true,
            data: {
                _id: user._id,
                isActive: user.isActive
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Error toggling user status'
        });
    }
}; /* end toggleUserStatus */

/* UPDATE PASSWORD */
export const updatePassword = async (req, res, next ) => {
    try {
        
        const currentUser = req.user;

        if (!currentUser) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        const { id } = req.params;
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({
                success: false,
                message: 'Password is required'
            });
        }

        
        const user = await User.findById(id);        

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        /* 🔐 REGLA DE NEGOCIO */
        if (currentUser.role === 'admin' && user.role !== 'cashier') {
            
            return res.status(403).json({
                success: false,
                message: 'Admins can only change cashier passwords'
            });
        }

        user.password = await bcrypt.hash(password, 10);
        await user.save();

        return res.status(200).json({
            success: true,
            message: 'Password updated'
        });

    } catch (error) {

        console.error('💥 ERROR UPDATE PASSWORD:', error);

        return res.status(500).json({
            success: false,
            message: 'Error updating password'
        });
    }
}; /* end updatePassword */
/* end userController.js */