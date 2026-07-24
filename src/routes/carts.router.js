const express = require('express');
const router = express.Router();
const CartManager = require('../managers/CartManager');
const ProductManager = require('../managers/ProductManager');

const cartManager = new CartManager();
const productManager = new ProductManager();

// POST /api/carts - Crear un nuevo carrito
router.post('/', async (req, res) => {
    try {
        const newCart = await cartManager.createCart();
        res.status(201).json({ status: 'success', payload: newCart });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// GET /api/carts/:cid - Obtener carrito por ID y desglosar productos con populate
router.get('/:cid', async (req, res) => {
    try {
        const cid = req.params.cid;
        const cart = await cartManager.getCartById(cid);

        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Cart not found' });
        }

        res.json({ status: 'success', payload: cart });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// POST /api/carts/:cid/products/:pid (o /product/:pid) - Agregar un producto al carrito
router.post('/:cid/products/:pid', async (req, res) => {
    try {
        const { cid, pid } = req.params;

        const product = await productManager.getProductById(pid);
        if (!product) {
            return res.status(404).json({ status: 'error', error: 'Product not found' });
        }

        const cart = await cartManager.addProductToCart(cid, pid);
        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Cart not found' });
        }

        res.json({ status: 'success', payload: cart });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// Soportar también la ruta antigua /product/:pid para mantener compatibilidad si es necesario
router.post('/:cid/product/:pid', async (req, res) => {
    try {
        const { cid, pid } = req.params;

        const product = await productManager.getProductById(pid);
        if (!product) {
            return res.status(404).json({ status: 'error', error: 'Product not found' });
        }

        const cart = await cartManager.addProductToCart(cid, pid);
        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Cart not found' });
        }

        res.json({ status: 'success', payload: cart });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// DELETE /api/carts/:cid/products/:pid - Eliminar un producto del carrito
router.delete('/:cid/products/:pid', async (req, res) => {
    try {
        const { cid, pid } = req.params;

        const cart = await cartManager.removeProductFromCart(cid, pid);
        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Cart or product not found' });
        }

        res.json({ status: 'success', message: 'Product removed from cart', payload: cart });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// PUT /api/carts/:cid - Actualizar todos los productos del carrito con un arreglo de productos
router.put('/:cid', async (req, res) => {
    try {
        const cid = req.params.cid;
        const { products } = req.body; // Se espera {"products": [{product: "id", quantity: X}, ...]}

        if (!Array.isArray(products)) {
            return res.status(400).json({ status: 'error', error: 'Products must be an array' });
        }

        const cart = await cartManager.updateCartProducts(cid, products);
        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Cart not found' });
        }

        res.json({ status: 'success', message: 'Cart products updated', payload: cart });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// PUT /api/carts/:cid/products/:pid - Actualizar SÓLO la cantidad de ejemplares de un producto
router.put('/:cid/products/:pid', async (req, res) => {
    try {
        const { cid, pid } = req.params;
        const { quantity } = req.body;

        if (quantity === undefined || typeof quantity !== 'number' || quantity < 0) {
            return res.status(400).json({ status: 'error', error: 'Quantity must be a non-negative number' });
        }

        const cart = await cartManager.updateProductQuantity(cid, pid, quantity);
        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Cart or product not found' });
        }

        res.json({ status: 'success', message: 'Product quantity updated', payload: cart });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// DELETE /api/carts/:cid - Eliminar todos los productos del carrito (vaciar)
router.delete('/:cid', async (req, res) => {
    try {
        const cid = req.params.cid;
        const cart = await cartManager.clearCart(cid);

        if (!cart) {
            return res.status(404).json({ status: 'error', error: 'Cart not found' });
        }

        res.json({ status: 'success', message: 'Cart cleared successfully', payload: cart });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

module.exports = router;
