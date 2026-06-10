const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function attachUser(req) {
    const token = req.cookies ? req.cookies.accessToken : null;
    if (!token) {
        const err = new Error('Accès refusé. Token manquant.');
        err.status = 401;
        throw err;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('name role');
    if (!user) {
        const err = new Error('Utilisateur introuvable.');
        err.status = 401;
        throw err;
    }

    req.user = {
        id: user._id.toString(),
        role: user.role,
        name: user.name,
    };
}

const verifyToken = async (req, res, next) => {
    try {
        await attachUser(req);
        next();
    } catch (err) {
        res.status(err.status || 401).json({ message: err.message || 'Token invalide ou expiré.' });
    }
};

const verifyAdmin = async (req, res, next) => {
    try {
        await attachUser(req);
        if (req.user && req.user.role === 'admin') {
            next();
        } else {
            res.status(403).json({ message: 'Accès refusé. Réservé aux administrateurs.' });
        }
    } catch (err) {
        res.status(err.status || 401).json({ message: err.message || 'Token invalide ou expiré.' });
    }
};

module.exports = { verifyToken, verifyAdmin };
