/* productController.js */
import Product from '../models/Product.js';
import { getPagination } from '../helpers/pagination.helper.js';

export const getProducts = async ( req, res, next ) => {
    try {

        const { q } = req.query;

        const { page, limit, skip } = getPagination( req.query );

        const activeOnly = req.query.activeOnly === 'true';
        const filter = {
            ...(q ? { name: { $regex: q, $options: 'i' } } : {}),
            ...(activeOnly ? { isActive: true } : {}),
        };

        const { sortField, sortDirection } = req.query;

        const sort = {};

        if ( sortField ) {
            sort[ sortField ] = sortDirection === 'desc' ? -1 : 1;
        }

        const [ data, total ] = await Promise.all([

            Product.find( filter )
                .sort( sort )
                .skip( skip ).
                limit( Number( limit )),
            Product.countDocuments( filter ),

        ]);

        res.json({
            data: data.map( formatProduct ),
            total,
            page: Number ( page ),
            limit: Number( limit ),
            totalPages: Math.ceil( total / limit ),
        });

    } catch ( err ) {
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
};

export const createProduct = async ( req, res, next ) => {
    try {

        const { name, price, stock } = req.body;

        const errors = [];
        if ( !name ) errors.push({
            field: 'name', message: 'name is required'
        });

        if ( price === undefined || price <= 0 ) errors.push({
            field: 'price', message: 'price must be a number greater than 0'
        });

        if ( stock === undefined || stock < 0 ) errors.push({
            field: 'stock', message: 'Stock must be 0 or more'
        });

        if ( errors.length > 0 ) {
            return res.status(422).json({
                error: 'Validation failed',
                details: errors
            });
        }

        const product = await Product.create({ name, price, stock });
        res.status(201).json( formatProduct( product ));
    } catch ( err ) {
        if ( err.name === 'ValidationError' ) {
            const details = Object.values( err.errors ).map(( e ) => ({
                field: e.path,
                message: e.message,
            }));
            return res.status(422).json({
                error: 'Validation failed', details
            });
        }
        
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
};

/* TEMPORAL createMany */
export const createProductsBulk = async ( req, res, next ) => {
    try {
        const products = req.body;

        if ( !Array.isArray(products) || products.length === 0 ) {
            return res.status(422).json({
                error: "validation failed",
                deatils: [{ field: 'body', message: 'Array of products is required' }]
            });
        }

        const inserted = await Product.insertMany( products );

        res.status(201).json({
            message: 'Product created successfully',
            count: inserted.length
        });
    } catch ( err ) {
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
};
/*  */

export const updateProduct = async ( req, res, next ) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if ( !product ) {
            return res.status(404).json({
                error: 'Product not found',
                id: req.params.id
            });
        }
        res.json( formatProduct( product ));
    } catch ( err ) {
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
};

export const deleteProduct = async ( req, res, next ) => {
    try {
        const product = await Product.findByIdAndDelete( req.params.id );

        if ( !product ) {
            return res.status(404).json({
                error: 'Product not found',
                id: req.params.id
            });
        }
        res.json({
            message: 'Product deleted successfully',
            id: req.params.id
        });
    } catch ( err ) {
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
};

export const toggleActive = async ( req, res, next ) => { /* <-- ajuste pc#0017 */
    try {
        const product = await Product.findById( req.params.id );

        if ( !product ) {
            return res.status(404).json({
                error: 'Product not found',
                id: req.params.id
            });
        }

        product.isActive = !product.isActive;
        await product.save();

        res.json( formatProduct( product ));
    } catch ( err ) {
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}; /* end toggleActive */

function formatProduct( doc ) {
    return {
        id: doc._id.toString(),
        name: doc.name,
        price: doc.price,
        stock: doc.stock,
        isActive: doc.isActive,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
    };
};

export {    
    formatProduct
}