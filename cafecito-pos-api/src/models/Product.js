/* Product.js */
import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'name is required'],
            maxlength: [100, 'name must be 100 characters or less'],
            trim: true,
        },

        price: {
            type: Number,
            required: [true, 'price is required'],
            min: [0.01, 'price must be greater than 0'],
        },
        
        stock: {
            type: Number,
            required: [true, 'stock is required'],
            min: [0, 'stock cannot be negative'],
            validate: {
                validator: Number.isInteger,
                message: 'stock must be an integer',
            },
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

const Product = mongoose.model( 'Product', productSchema );

export default Product;