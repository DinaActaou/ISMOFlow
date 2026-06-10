const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { verifyToken } = require('../middlewares/auth');
const { enrichNotifications } = require('../utils/notificationHelper');

// GET /api/notifications - Get all notifications for the logged-in user
router.get('/', verifyToken, async (req, res) => {
    try {
        const notifications = await Notification.find({ user_id: req.user.id })
            .populate('sender_id', 'name email role')
            .populate({
                path: 'request_id',
                select: 'request_type student_id',
                populate: { path: 'student_id', select: 'name email' },
            })
            .sort({ created_at: -1 });

        const enriched = await enrichNotifications(notifications);
        res.json(enriched);
    } catch (err) {
        res.status(500).json({ message: "Erreur serveur", error: err.message });
    }
});

// GET /api/notifications/unread-count - Get the number of unread notifications
router.get('/unread-count', verifyToken, async (req, res) => {
    try {
        const count = await Notification.countDocuments({ user_id: req.user.id, is_read: false });
        res.json({ unread_count: count });
    } catch (err) {
        res.status(500).json({ message: "Erreur serveur", error: err.message });
    }
});

// PUT /api/notifications/:id/read - Mark a specific notification as read
router.put('/:id/read', verifyToken, async (req, res) => {
    try {
        const notificationId = req.params.id;
        const notification = await Notification.findOneAndUpdate(
            { _id: notificationId, user_id: req.user.id },
            { $set: { is_read: true } },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ message: "Notification introuvable." });
        }

        res.json(notification);
    } catch (err) {
        res.status(500).json({ message: "Erreur serveur", error: err.message });
    }
});

router.put('/read-all', verifyToken, async (req, res) => {
    try {
        await Notification.updateMany(
            { user_id: req.user.id, is_read: false },
            { $set: { is_read: true } }
        );
        res.json({ message: "Toutes les notifications ont été marquées comme lues." });
    } catch (err) {
        res.status(500).json({ message: "Erreur serveur", error: err.message });
    }
});

module.exports = router;
