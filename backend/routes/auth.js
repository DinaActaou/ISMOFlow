const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { verifyToken } = require('../middlewares/auth');


const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, 
    message: { message: "Trop de tentatives de connexion, veuillez réessayer plus tard." }
});
// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role, study_year, study_field } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "Cet utilisateur existe déjà." });
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);
        const newUser = new User({
            name,
            email,
            password: passwordHash,
            study_year: role === 'admin' ? undefined : study_year,
            study_field: role === 'admin' ? undefined : study_field,
            role: role === 'admin' ? 'admin' : 'student', 
            status: role === 'admin' ? 'approved' : 'pending'
        });

        await newUser.save();
        if (newUser.role === 'student') {
            const admins = await User.find({ role: 'admin' });
            const notifications = admins.map(admin => ({
                user_id: admin._id,
                sender_id: newUser._id,
                title: 'Nouveau compte stagiaire',
                message: `${newUser.name} — demande la création d'un compte (${newUser.email}).`,
                is_read: false,
            }));
            if (notifications.length > 0) {
                await Notification.insertMany(notifications);
            }
        }

        res.status(201).json({ message: "Utilisateur créé avec succès." });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/login', loginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "Email ou mot de passe incorrect." });
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ message: "Email ou mot de passe incorrect." });

        const payload = { id: user._id.toString(), role: user.role, name: user.name };
        res.clearCookie('accessToken', { httpOnly: true, sameSite: 'lax' });
        res.clearCookie('refreshToken', { httpOnly: true, sameSite: 'lax' });

        const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
        const refreshToken = jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' });

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 15 * 60 * 1000 // 15 minutes
        });

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.json({ role: user.role, name: user.name, id: user._id, status: user.status });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/auth/me
router.get('/me', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });
        res.json({ role: user.role, name: user.name, id: user._id, status: user.status });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/auth/refresh
router.post('/refresh', async (req, res) => {
    const refreshToken = req.cookies ? req.cookies.refreshToken : null;
    if (!refreshToken) return res.status(401).json({ message: "Refresh Token manquant" });

    try {
        const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
        const user = await User.findById(decoded.id).select('name role');
        if (!user) {
            res.clearCookie('accessToken');
            res.clearCookie('refreshToken');
            return res.status(401).json({ message: "Utilisateur introuvable" });
        }
        const payload = { id: user._id.toString(), role: user.role, name: user.name };

        const newAccessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });

        res.cookie('accessToken', newAccessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 15 * 60 * 1000
        });

        res.json({ message: "Token refreshed" });
    } catch (err) {
        res.clearCookie('accessToken');
        res.clearCookie('refreshToken');
        res.status(401).json({ message: "Refresh Token invalide" });
    }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    res.json({ message: "Déconnexion réussie." });
});

module.exports = router;
