const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { verifyAdmin } = require('../middlewares/auth');

// GET /api/admin/requests - View all student requests
router.get('/requests', verifyAdmin, async (req, res) => {
    try {
        const requests = await Request.find()
            .populate('student_id', 'name email')
            .sort({ created_at: -1 });
        res.json(requests);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/admin/requests/:id/status - Update request status
router.put('/requests/:id/status', verifyAdmin, async (req, res) => {
    try {
        const { status } = req.body;

        // Valid status values (Removed Approved)
        const validStatuses = ['Pending', 'In Progress', 'Rejected', 'Ready'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: "Statut invalide." });
        }

        const request = await Request.findById(req.params.id);
        if (!request) return res.status(404).json({ message: "Demande introuvable." });

        request.status = status;

        // If final status, set processed_at
        if (status === 'Rejected' || status === 'Ready') {
            request.processed_at = Date.now();
        }

        const updatedRequest = await request.save();

        // Notify the student
        let notificationMsg = "";
        let notificationTitle = "Mise à jour de votre demande";

        // Dynamic mapping for document names
        const docMapping = {
            'School Certificate': 'Attestation de scolarité',
            'Transcript': 'Relevé de notes',
            'Internship Agreement': 'Convention de stage'
        };
        const docName = docMapping[request.request_type] || request.request_type;

        if (status === 'Rejected') {
            notificationMsg = `Votre demande pour : ${docName} a été rejetée.`;
        } else if (status === 'Ready') {
            notificationMsg = `Votre document (${docName}) est prêt.`;
            notificationTitle = "Document prêt";
        } else {
            const statusFr = status === 'In Progress' ? 'en cours de traitement' : 'mise en attente';
            notificationMsg = `Le statut de votre demande de document (${docName}) a été mis à jour : ${statusFr}.`;
        }

        if (notificationMsg) {
            await new Notification({
                user_id: request.student_id,
                sender_id: req.user.id,
                request_id: request._id,
                title: notificationTitle,
                message: notificationMsg,
                is_read: false,
            }).save();
        }

        res.json(updatedRequest);
    } catch (err) {
        console.error("Erreur Backend sur PUT /api/admin/requests/status :", err);
        res.status(500).json({ message: err.message });
    }
});

// GET /api/admin/users - List all students
router.get('/users', verifyAdmin, async (req, res) => {
    try {
        const users = await User.find({ role: 'student' }).sort({ created_at: -1 }).select('-password');
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PUT /api/admin/users/:id/status - Approve or reject user
router.put('/users/:id/status', verifyAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        if (!['pending', 'approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: "Statut d'utilisateur invalide." });
        }

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });

        user.status = status;
        await user.save();

        // Notify user if approved/rejected
        let notificationMsg = "";
        if (status === 'approved') {
            notificationMsg = "Votre compte a été approuvé. Vous pouvez maintenant soumettre des demandes.";
        } else if (status === 'rejected') {
            notificationMsg = "Votre compte a été refusé. Veuillez contacter l'administration.";
        }

        if (notificationMsg) {
            await new Notification({
                user_id: user._id,
                sender_id: req.user.id,
                title: "Mise à jour de votre compte",
                message: notificationMsg,
                is_read: false,
            }).save();
        }

        res.json({ message: "Statut mis à jour", user: { id: user._id, status: user.status } });
    } catch (err) {
        console.error("Erreur Backend sur PUT /api/admin/users/status :", err);
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/admin/users/:id - Delete student and their requests
router.delete('/users/:id', verifyAdmin, async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "Utilisateur introuvable." });
        if (user.role === 'admin') return res.status(403).json({ message: "Impossible de supprimer un administrateur ici." });

        // Delete user's requests and notifications to clean up
        await Request.deleteMany({ student_id: req.params.id });
        await Notification.deleteMany({ user_id: req.params.id });
        
        // Delete the user
        await User.findByIdAndDelete(req.params.id);

        res.json({ message: "Utilisateur supprimé avec succès." });
    } catch (err) {
        console.error("Erreur Backend sur DELETE /api/admin/users :", err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
