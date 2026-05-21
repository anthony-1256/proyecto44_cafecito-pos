/* customerController.js */
import Customer from "../models/Customer.js";
import { getPagination } from "../helpers/pagination.helper.js";

/* GET /api/customers */
export const getCustomers = async (req, res) => {
    try {

        if (!req.user) {
            return res.status(401).json({
                error: 'Unauthorized'
            });
        }

        const { q, sortField, sortDirection } = req.query;
        const { page, limit, skip } = getPagination(req.query);

        const safeQ = q
            ? q.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' )
            : null; /* <-- ajuste pc#0001 */

        const filter = safeQ
            ? {
                $or: [
                    { name: { $regex: safeQ, $options: 'i' } },
                    { phoneOrEmail: { $regex: safeQ, $options: 'i' } },
                ],
            }
            : {};

        const direction = sortDirection === 'desc' ? -1 : 1;

        const pipeline = [
            { $match: filter },

            {
                $addFields: {
                    discount: {
                        $cond: {
                            if: { $eq: [ '$isGeneral', true ] },
                            then: 0,
                            else: {                                
                                $switch: {
                                    branches: [
                                        { case: { $gte: ['$purchasesCount', 8] }, then: 15 },
                                        { case: { $gte: ['$purchasesCount', 4] }, then: 10 },
                                        { case: { $gte: ['$purchasesCount', 1] }, then: 5 },
                                    ],
                                    default: 0
                                }
                            }
                        }
                    }
                }
            },

            {
                $sort: {
                    [sortField || 'createdAt']: direction
                }
            },

            { $skip: skip },
            { $limit: Number(limit) }
        ];

        const data = await Customer.aggregate(pipeline);
        const total = await Customer.countDocuments(filter);

        res.json({
            data: data.map(formatCustomer),
            total,
            page: Number(page),
            limit: Number(limit),
            totalPages: Math.ceil(total / limit)
        });

    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
}; /* end getCustomers */

/* GET /api/customers/:id */
export const getCustomerById = async (req, res) => {
    try {
        
        if (!req.user) {
            return res.status(401).json({
                error: 'Unauthorized'
            });
        }
        
        const customer = await Customer.findById( req.params.id );

        if ( !customer ) {
            return res
                .status(404)
                .json({ error: 'Customer not found', id: req.params.id });
        }
        res.json( formatCustomer( customer ));
    } catch ( err ) {
        res.status(500).json({ error: 'Internal server error' });
    }
}; /* end getCustomerById */

/* POST /api/customers */
export const createCustomer = async (req, res) => {
    try {
        const { name, phoneOrEmail } = req.body;

        const currentUser = req.user;

        if (!currentUser) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized'
            });
        }

        // Validación manual para dar mensajes del contrato
        const errors = [];
        if ( !name || name.trim().length < 2 ) {
        errors.push({
            field: 'name',
            message: 'name must be at least 2 characters'
        });
    }
    if ( !phoneOrEmail ) {
        errors.push({
            field: 'phoneOrEmail',
            message: 'phoneOrEmail is required'
        });
    }
    
    if ( errors.length > 0 ) {
        return res
            .status(422)
            .json({ error: 'Validation failed', details: errors });
        }

        const customer = await Customer.create({
            name,
            phoneOrEmail,
            createdBy: currentUser._id
        });
        res.status(201).json( formatCustomer( customer ));

    } catch ( err ) {
        if ( err.name === 'ValidationError' ) {
        const details = Object.values( err.errors ).map((e) => ({
            field: e.path,
            message: e.message,
        }));
        return res.status(422).json({ error: 'Validation failed', details });
    }
        res.status(500).json({ error: 'Internal server error' });
    }
}; /* end createCustomer */

export const updateCustomer = async (req, res) => {
    try {
        const { name, phoneOrEmail } = req.body;

        const currentUser = req.user;

        if (!currentUser) {
            return res.status(401).json({
                error: 'Unauthorized'
            });
        }

        const errors = [];

        if ( !name || name.trim().length < 2 ) {
            errors.push({
                field: 'name',
                message: 'Name must be at least 2 characters'
            });
        }

        if ( !phoneOrEmail ) {
            errors.push({
                field: 'phoneOrEmail',
                message: 'phoneOrEmail is required'
            });
        }

        if (errors.length > 0 ) {
            return res
                .status(422)
                .json({ error: 'Validation failed', details: errors });
        }

        const existing = await Customer.findById(
            req.params.id
        ); /* <-- ajuste pc#0001 */

        if ( !existing ) {
            return res.status(404).json({
                error: 'Customer not found',
                id: req.params.id
            });
        }

        if ( existing.isGeneral ) { /* <-- ajuste pc#0001 */
            return res.status(403).json({
                error: 'General customer cannot be updated'
            });
        } /* <-- ajuste pc#0001 */

        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            { name, phoneOrEmail },
            { new: true, runValidators: true }
        );

        res.json( formatCustomer( customer ));

    } catch ( err ) {

        if ( err.name === 'ValidationError' ) {

            const details = Object.values( err.errors ).map(( e ) => ({
                field: e.path,
                message: e.message,
            }));

            return res
                .status(422)
                .json({ error: 'Validation failed', details });
        }

        res.status(500).json({
            error: 'Internal server error'
        });
    }
}; /* end updateCutomer */

export const getGeneralCustomer = async ( req, res ) => {
    try {
        let customer = await Customer.findOne({ isGeneral: true });

        if ( !customer ) {
            customer = await Customer.create({
                name: '00_Cliente General',
                phoneOrEmail: 'general@cafeteria.com',
                purchasesCount: 0,
                isGeneral: true,
            });
        }

        res.json( formatCustomer( customer ));
    } catch ( err ) {
        res.status(500).json({ error: 'Internal server error' });
    }
} /* end getGeneralCustomer */

export const deleteCustomer = async ( req, res ) => {
    try {

        const customer = await Customer.findById(
            req.params.id
        );

    if ( !customer ) {
        return res.status(404).json({
            error: 'Customer not found',
            id: req.params.id
        });
    }

    if ( customer.isGeneral ) {
        return res.status(403).json({
            error: 'General customer cannot be deleted'
        });
    }

    await customer.deleteOne();

    res.json({
        message: 'Customer deleted successfully',
        id: req.params.id
    });

    } catch ( err ) {

        res.status(500).json({
            error: 'Internal server error'
        });

    }
}; /* end deleteCustomer */

function formatCustomer( doc ) {
    return {
        id: doc._id?.toString(),
        name: doc.name,
        phoneOrEmail: doc.phoneOrEmail,
        purchasesCount: doc.purchasesCount,
        isGeneral: doc.isGeneral ?? false,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
    };
} /* end formatCustomer */