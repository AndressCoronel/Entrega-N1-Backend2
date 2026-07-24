const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const PRIVATE_KEY = 'coderSecretKeyForJWT';

// Encriptación de contraseña
const createHash = (password) => {
    return bcrypt.hashSync(password, bcrypt.genSaltSync(10));
};

const isValidPassword = (user, password) => {
    return bcrypt.compareSync(password, user.password);
};

// Generación de token JWT
const generateToken = (user) => {
    const token = jwt.sign({ user }, PRIVATE_KEY, { expiresIn: '24h' });
    return token;
};

module.exports = {
    createHash,
    isValidPassword,
    generateToken,
    PRIVATE_KEY
};
