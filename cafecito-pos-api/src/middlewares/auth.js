/* auth.js */
import jwt from 'jsonwebtoken';

export const authenticate = ( req, res, next ) => {
    const header = req.headers.authorization;
    if ( !header || !header.startsWith( 'Bearer' ) ) {
        return res.status(401).json({ error: "Token required" });
    }

    try {
        const token = header.split( " " )[1];
        const payload = jwt.verify( token, process.env.JWT_SECRET );

        req.user = { _id: payload.id, role: payload.role };
        
        next();
    } catch ( err ) {
        return res.status(401).json({ error: "Invalid or expired token " });
    }
};

export const authorize = ( ...roles ) => {
    return  ( req, res, next ) => {
        if ( !roles.includes( req.user.role ) ) {
            return res.status(403).json({ error: "Forbidden: insufficient permissions" });
    }
        next();
    };
};