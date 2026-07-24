const passport = require('passport');
const local = require('passport-local');
const passportJwt = require('passport-jwt');
const UserModel = require('../models/users.model');
const CartModel = require('../models/carts.model');
const { createHash, isValidPassword, PRIVATE_KEY } = require('../utils');

const LocalStrategy = local.Strategy;
const JWTStrategy = passportJwt.Strategy;
const ExtractJWT = passportJwt.ExtractJwt;

// Extractor personalizado de Cookies
const cookieExtractor = (req) => {
    let token = null;
    if (req && req.cookies) {
        token = req.cookies['coderCookieToken'];
    }
    return token;
};

const initializePassport = () => {
    // Estrategia de Registro (Local)
    passport.use('register', new LocalStrategy(
        { passReqToCallback: true, usernameField: 'email' },
        async (req, username, password, done) => {
            const { first_name, last_name, age } = req.body;
            try {
                const user = await UserModel.findOne({ email: username });
                if (user) {
                    return done(null, false, { message: 'El usuario ya existe' });
                }

                // Crear un carrito para el usuario
                const newCart = await CartModel.create({ products: [] });

                const newUser = {
                    first_name,
                    last_name,
                    email: username,
                    age,
                    password: createHash(password),
                    cart: newCart._id,
                    role: req.body.role || 'user'
                };

                const result = await UserModel.create(newUser);
                return done(null, result);
            } catch (error) {
                return done(error);
            }
        }
    ));

    // Estrategia de Login (Local)
    passport.use('login', new LocalStrategy(
        { usernameField: 'email' },
        async (username, password, done) => {
            try {
                const user = await UserModel.findOne({ email: username });
                if (!user) {
                    return done(null, false, { message: 'Usuario no encontrado' });
                }
                if (!isValidPassword(user, password)) {
                    return done(null, false, { message: 'Contraseña incorrecta' });
                }
                return done(null, user);
            } catch (error) {
                return done(error);
            }
        }
    ));

    // Estrategia "current" (JWT)
    passport.use('current', new JWTStrategy(
        {
            jwtFromRequest: ExtractJWT.fromExtractors([cookieExtractor, ExtractJWT.fromAuthHeaderAsBearerToken()]),
            secretOrKey: PRIVATE_KEY
        },
        async (jwt_payload, done) => {
            try {
                // Buscamos el usuario por su ID en el payload JWT y populamos el carrito
                const user = await UserModel.findById(jwt_payload.user._id).populate('cart');
                if (!user) {
                    return done(null, false, { message: 'Usuario no encontrado' });
                }
                return done(null, user);
            } catch (error) {
                return done(error);
            }
        }
    ));
};

module.exports = initializePassport;
