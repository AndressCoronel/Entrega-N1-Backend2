const express = require('express');
const { Server } = require('socket.io');
const handlebars = require('express-handlebars');
const path = require('path');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const passport = require('passport');

const productsRouter = require('./routes/products.router');
const cartsRouter = require('./routes/carts.router');
const sessionsRouter = require('./routes/sessions.router');
const viewsRouter = require('./routes/views.router');
const ProductManager = require('./managers/ProductManager');
const initializePassport = require('./config/passport.config');

const app = express();
const PORT = 8080;

const productManager = new ProductManager();

// Conexión a MongoDB (Local ecommerce)
mongoose.connect('mongodb://127.0.0.1:27017/ecommerce')
    .then(() => console.log('Conectado con éxito a MongoDB'))
    .catch((error) => console.error('Error al conectar a MongoDB:', error));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());

// Inicializar Passport
initializePassport();
app.use(passport.initialize());

// Configuración de Handlebars con helpers personalizados
app.engine('handlebars', handlebars.engine({
    helpers: {
        multiply: (a, b) => {
            const numA = parseFloat(a) || 0;
            const numB = parseFloat(b) || 0;
            return (numA * numB).toFixed(2);
        },
        calculateTotal: (products) => {
            if (!products || !Array.isArray(products)) return "0.00";
            const total = products.reduce((acc, curr) => {
                const price = curr.product && curr.product.price ? parseFloat(curr.product.price) : 0;
                const quantity = parseInt(curr.quantity) || 0;
                return acc + (price * quantity);
            }, 0);
            return total.toFixed(2);
        },
        substring: (str, start, len) => {
            if (typeof str !== 'string') return '';
            return str.substr(start, len);
        }
    }
}));
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'handlebars');

// Middleware global para pasar el usuario autenticado a las vistas mediante JWT
app.use((req, res, next) => {
    // Si hay una cookie con el token, autenticamos silenciosamente para la UI
    if (req.cookies && req.cookies['coderCookieToken']) {
        passport.authenticate('current', { session: false }, (err, user, info) => {
            if (user) {
                req.user = user;
                res.locals.user = {
                    _id: user._id,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    email: user.email,
                    age: user.age,
                    cart: user.cart,
                    role: user.role
                };
            }
            next();
        })(req, res, next);
    } else {
        next();
    }
});

const httpServer = app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
});

const io = new Server(httpServer);

app.use((req, res, next) => {
    req.io = io;
    next();
});

io.on('connection', async (socket) => {
    console.log('New client connected');

    try {
        const products = await productManager.getProducts();
        socket.emit('updateProducts', products);
    } catch (error) {
        console.error('Error al enviar productos iniciales por socket:', error);
    }

    socket.on('createProduct', async (productData) => {
        const result = await productManager.addProduct(productData);
        if (typeof result !== 'string') {
            const products = await productManager.getProducts();
            io.emit('updateProducts', products);
        }
    });

    socket.on('deleteProduct', async (pid) => {
        // En MongoDB el ID es una cadena (ObjectId), no un entero
        const result = await productManager.deleteProduct(pid);
        if (result) {
            const products = await productManager.getProducts();
            io.emit('updateProducts', products);
        }
    });
});

app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/', viewsRouter);

