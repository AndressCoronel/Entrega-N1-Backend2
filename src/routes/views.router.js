const express = require('express');
const router = express.Router();
const ProductManager = require('../managers/ProductManager');
const CartManager = require('../managers/CartManager');
const ProductModel = require('../models/products.model');

const productManager = new ProductManager();
const cartManager = new CartManager();

// Ruta de inicio
router.get('/', async (req, res) => {
    try {
        const products = await productManager.getProducts();
        res.render('home', {
            title: 'Inicio',
            products,
            style: 'style.css'
        });
    } catch (error) {
        res.status(500).send('Error interno del servidor');
    }
});

// Ruta para productos en tiempo real (Websockets)
router.get('/realtimeproducts', async (req, res) => {
    try {
        const products = await productManager.getProducts();
        res.render('realTimeProducts', {
            title: 'Productos en Tiempo Real',
            products,
            style: 'style.css'
        });
    } catch (error) {
        res.status(500).send('Error interno del servidor');
    }
});

// Ruta para ver todos los productos con paginación
router.get('/products', async (req, res) => {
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

        const options = {
            limit,
            page,
            sort: sortOption,
            lean: true
        };

        const result = await ProductModel.paginate(filter, options);

        // Construir links
        const baseUrl = '/products';
        const buildLink = (targetPage) => {
            const queryParams = { ...req.query, page: targetPage };
            const queryString = new URLSearchParams(queryParams).toString();
            return `${baseUrl}?${queryString}`;
        };

        const prevLink = result.hasPrevPage ? buildLink(result.prevPage) : null;
        const nextLink = result.hasNextPage ? buildLink(result.nextPage) : null;

        res.render('products', {
            title: 'Productos',
            products: result.docs,
            totalPages: result.totalPages,
            prevPage: result.prevPage,
            nextPage: result.nextPage,
            page: result.page,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
            prevLink,
            nextLink,
            style: 'style.css'
        });
    } catch (error) {
        res.status(500).send('Error interno del servidor');
    }
});

// Ruta para ver detalles de un producto específico
router.get('/products/:pid', async (req, res) => {
    try {
        const pid = req.params.pid;
        const product = await productManager.getProductById(pid);

        if (!product) {
            return res.status(404).send('Producto no encontrado');
        }

        res.render('productDetail', {
            title: product.title,
            product,
            style: 'style.css'
        });
    } catch (error) {
        res.status(500).send('Error interno del servidor');
    }
});

// Ruta para ver un carrito específico
router.get('/carts/:cid', async (req, res) => {
    try {
        const cid = req.params.cid;
        const cart = await cartManager.getCartById(cid);

        if (!cart) {
            return res.status(404).send('Carrito no encontrado');
        }

        res.render('cart', {
            title: 'Detalle del Carrito',
            products: cart.products,
            cartId: cart._id,
            style: 'style.css'
        });
    } catch (error) {
        res.status(500).send('Error interno del servidor');
    }
});

// Middleware para vistas: si no está logueado, redirige a /login
const isAuthenticated = (req, res, next) => {
    if (req.user) {
        return next();
    }
    res.redirect('/login');
};

// Middleware para vistas: si ya está logueado, redirige a /profile
const isNotAuthenticated = (req, res, next) => {
    if (!req.user) {
        return next();
    }
    res.redirect('/profile');
};

// Vistas de Autenticación
router.get('/login', isNotAuthenticated, (req, res) => {
    res.render('login', { title: 'Iniciar Sesión' });
});

router.get('/register', isNotAuthenticated, (req, res) => {
    res.render('register', { title: 'Registrarse' });
});

router.get('/profile', isAuthenticated, (req, res) => {
    res.render('profile', { title: 'Mi Perfil' });
});

module.exports = router;

