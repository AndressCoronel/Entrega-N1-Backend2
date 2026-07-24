const CartModel = require('../models/carts.model');

class CartManager {
    async createCart() {
        try {
            const newCart = await CartModel.create({ products: [] });
            return newCart.toObject();
        } catch (error) {
            console.error(`Error al crear carrito: ${error.message}`);
            return null;
        }
    }

    async getCartById(cid) {
        try {
            // Nota: El pre-hook en el modelo de carritos ya se encarga de hacer .populate('products.product')
            return await CartModel.findById(cid).lean();
        } catch (error) {
            console.error(`Error al obtener carrito: ${error.message}`);
            return null;
        }
    }

    async addProductToCart(cid, pid) {
        try {
            const cart = await CartModel.findById(cid);
            if (!cart) return null;

            const productIndex = cart.products.findIndex(p => p.product.toString() === pid);

            if (productIndex !== -1) {
                cart.products[productIndex].quantity++;
            } else {
                cart.products.push({
                    product: pid,
                    quantity: 1
                });
            }

            await cart.save();
            return cart.toObject();
        } catch (error) {
            console.error(`Error al agregar producto al carrito: ${error.message}`);
            return null;
        }
    }

    async removeProductFromCart(cid, pid) {
        try {
            const cart = await CartModel.findById(cid);
            if (!cart) return null;

            cart.products = cart.products.filter(p => p.product.toString() !== pid);
            await cart.save();
            return cart.toObject();
        } catch (error) {
            console.error(`Error al eliminar producto del carrito: ${error.message}`);
            return null;
        }
    }

    async updateCartProducts(cid, productsArray) {
        try {
            const cart = await CartModel.findById(cid);
            if (!cart) return null;

            cart.products = productsArray;
            await cart.save();
            return cart.toObject();
        } catch (error) {
            console.error(`Error al actualizar productos del carrito: ${error.message}`);
            return null;
        }
    }

    async updateProductQuantity(cid, pid, quantity) {
        try {
            const cart = await CartModel.findById(cid);
            if (!cart) return null;

            const productIndex = cart.products.findIndex(p => p.product.toString() === pid);
            if (productIndex === -1) return null;

            cart.products[productIndex].quantity = quantity;
            await cart.save();
            return cart.toObject();
        } catch (error) {
            console.error(`Error al actualizar la cantidad del producto en el carrito: ${error.message}`);
            return null;
        }
    }

    async clearCart(cid) {
        try {
            const cart = await CartModel.findById(cid);
            if (!cart) return null;

            cart.products = [];
            await cart.save();
            return cart.toObject();
        } catch (error) {
            console.error(`Error al vaciar carrito: ${error.message}`);
            return null;
        }
    }
}

module.exports = CartManager;
