/* authController.js */
import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const login = async (req, res) => {
    
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            error: "Email and password are required"
        });
    }

    try {
        const user = await User.findOne({ email });        

        if (!user) {
            return res.status(401).json({
                error: "Invalid credentials"
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                error: "User is inactive"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                error: "Invalid credentials"
            });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        return res.json({
            message: "Login successful",
            token,
            user: {
                _id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "Internal server error"
        });
    }
}; /* end login */

const register = async (req, res) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            error: "Name, email and password are required"
        });
    }

    try {
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                error: "Email already in use"
            });
        }

        const creatorRole = req.user.role;

        // 🔒 CONTROL DE MATRIZ
        let finalRole = "cashier";

        if (creatorRole === "main_admin") {
            finalRole = role || "cashier";
        }

        if (creatorRole === "admin") {
            if (role && role !== "cashier") {
                return res.status(403).json({
                    error: "Admins can only create cashiers"
                });
            }
            finalRole = "cashier";
        }

        const hashedPassword = await bcrypt.hash( password, 10 );

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: finalRole,
        });

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                _id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            error: "Internal server error"
        });
    }
}; /* end register */

const refreshToken = async (req, res) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({
            error: "Token required"
        });
    }

    try {
        const token = header.split(" ")[1];
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(payload.id);

        if (!user || !user.isActive) {
            return res.status(403).json({
                error: "User inactive or not found"
            });
        }

        const newToken = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        return res.json({
            message: "Token refreshed",
            token: newToken
        });

    } catch (err) {
        return res.status(401).json({
            error: "Invalid or expired token"
        });
    }
}; /* end refreshToken */

const getMe = async ( req, res, next ) => {    
    try {
        const user = await User.findById( req.user._id ).select( "-password" );

        if ( !user ) {
            return res.status(404).json({
                error: "User not found"
            });
        }

        return res.json( user );

    } catch ( err ) {
        console.error( err );
        return res.status(500).json({
            error: "Internal server error"
        });        
    }
}; /* end getMe */

export { login, register, refreshToken, getMe };
/* end authController.js */