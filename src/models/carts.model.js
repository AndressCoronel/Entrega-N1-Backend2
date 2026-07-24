const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
    products: {
        type: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'products',
                    required: true
                },
                quantity: {
                    type: Number,
                    default: 1
                }
            }
        ],
        default: []
    }
}, {
    timestamps: true
});

// Middleware de Mongoose para hacer auto-populate de los productos al consultar carritos
cartSchema.pre('findOne', function() {
    this.populate('products.product');
});
cartSchema.pre('find', function() {
    this.populate('products.product');
});

const CartModel = mongoose.model('carts', cartSchema);

module.exports = CartModel;
