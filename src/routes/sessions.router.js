const express = require('express');
const passport = require('passport');
const { generateToken } = require('../utils');

const router = express.Router();

// Helper middleware para manejar las llamadas a Passport de forma personalizada
const passportCall = (strategy) => {
    return async (req, res, next) => {
        passport.authenticate(strategy, { session: false }, (err, user, info) => {
            if (err) return next(err);
            if (!user) {
                const errorMessage = info && (info.message || (info.messages && info.messages.join(', '))) 
                    ? (info.message || info.messages.join(', ')) 
                    : 'No autorizado / Token inválido o inexistente';
                return res.status(401).send({ status: 'error', error: errorMessage });
            }
            req.user = user;
            next();
        })(req, res, next);
    };
};

// Middleware para autorizar roles
const authorization = (role) => {
    return async (req, res, next) => {
        if (!req.user) return res.status(401).send({ status: 'error', error: 'No autorizado' });
        if (req.user.role !== role) {
            return res.status(403).send({ status: 'error', error: 'Sin permisos suficientes' });
        }
        next();
    };
};

// Ruta POST para el registro de usuarios
router.post('/register', (req, res, next) => {
    passport.authenticate('register', { session: false }, (err, user, info) => {
        if (err) return next(err);
        if (!user) {
            return res.status(400).send({ status: 'error', error: info.message || 'Error en el registro' });
        }
        res.status(201).send({ status: 'success', message: 'Usuario registrado con éxito', payload: user });
    })(req, res, next);
});

// Ruta POST para el login
router.post('/login', (req, res, next) => {
    passport.authenticate('login', { session: false }, (err, user, info) => {
        if (err) return next(err);
        if (!user) {
            return res.status(400).send({ status: 'error', error: info.message || 'Credenciales inválidas' });
        }

        const userPayload = {
            _id: user._id,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            age: user.age,
            cart: user.cart,
            role: user.role
        };

        const token = generateToken(userPayload);

        res.cookie('coderCookieToken', token, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000 // 24 horas
        });

        res.send({ status: 'success', message: 'Login exitoso', token, payload: userPayload });
    })(req, res, next);
});

// Ruta GET para obtener el usuario actual
router.get('/current', passportCall('current'), (req, res) => {
    const userResponse = {
        _id: req.user._id,
        first_name: req.user.first_name,
        last_name: req.user.last_name,
        email: req.user.email,
        age: req.user.age,
        cart: req.user.cart, // Contendrá el carrito populado gracias al populate en la estrategia 'current'
        role: req.user.role
    };
    res.send({ status: 'success', payload: userResponse });
});

// Ruta POST para cerrar sesión y limpiar la cookie del token
router.post('/logout', (req, res) => {
    res.clearCookie('coderCookieToken');
    res.send({ status: 'success', message: 'Sesión cerrada con éxito' });
});

module.exports = router;
