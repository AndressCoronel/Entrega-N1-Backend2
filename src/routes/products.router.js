const express = require('express');
const router = express.Router();
const ProductManager = require('../managers/ProductManager');
const ProductModel = require('../models/products.model');

const productManager = new ProductManager();

// GET /api/products con filtros, ordenamiento y paginación
router.get('/', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const page = parseInt(req.query.page) || 1;
        const sort = req.query.sort;
        const query = req.query.query;

        // Construir filtro
        let filter = {};
        if (query) {
            if (query === 'true' || query === 'false') {
                filter = { status: query === 'true' };
            } else {
                filter = { category: query };
            }
        }

        // Construir ordenamiento por precio
        let sortOption = {};
        if (sort) {
            sortOption.price = sort === 'asc' ? 1 : -1;
        }

        // Configuración de paginación
        const options = {
            limit,
            page,
            sort: sortOption,
            lean: true
        };

        const result = await ProductModel.paginate(filter, options);

        // Construir links previos y siguientes
        const baseUrl = `${req.protocol}://${req.get('host')}${req.baseUrl}`;
        const buildLink = (targetPage) => {
            const queryParams = { ...req.query, page: targetPage };
            const queryString = new URLSearchParams(queryParams).toString();
            return `${baseUrl}?${queryString}`;
        };

        const prevLink = result.hasPrevPage ? buildLink(result.prevPage) : null;
        const nextLink = result.hasNextPage ? buildLink(result.nextPage) : null;

        res.json({
            status: 'success',
            payload: result.docs,
            totalPages: result.totalPages,
            prevPage: result.prevPage,
            nextPage: result.nextPage,
            page: result.page,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
            prevLink,
            nextLink
        });

    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// GET /api/products/:pid
router.get('/:pid', async (req, res) => {
    try {
        const pid = req.params.pid;
        const product = await productManager.getProductById(pid);

        if (!product) {
            return res.status(404).json({ status: 'error', error: 'Product not found' });
        }

        res.json(product);
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// POST /api/products
router.post('/', async (req, res) => {
    try {
        const productData = req.body;

        const newProduct = await productManager.addProduct(productData);

        if (typeof newProduct === 'string') {
            return res.status(400).json({ status: 'error', error: newProduct });
        }

        // Emitir actualización de productos por WebSocket
        const products = await productManager.getProducts();
        req.io.emit('updateProducts', products);

        res.status(201).json({ status: 'success', payload: newProduct });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// PUT /api/products/:pid
router.put('/:pid', async (req, res) => {
    try {
        const pid = req.params.pid;
        const updates = req.body;

        const updatedProduct = await productManager.updateProduct(pid, updates);

        if (!updatedProduct) {
            return res.status(404).json({ status: 'error', error: 'Product not found' });
        }

        res.json({ status: 'success', payload: updatedProduct });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

// DELETE /api/products/:pid
router.delete('/:pid', async (req, res) => {
    try {
        const pid = req.params.pid;
        const result = await productManager.deleteProduct(pid);

        if (!result) {
            return res.status(404).json({ status: 'error', error: 'Product not found' });
        }

        // Emitir actualización de productos por WebSocket
        const products = await productManager.getProducts();
        req.io.emit('updateProducts', products);

        res.json({ status: 'success', message: 'Product deleted', payload: result });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
});

module.exports = router;
