const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { verifyToken } = require('../middlewares/auth');

// POST /api/requests - Create a new request
router.post('/', verifyToken, async (req, res) => {
    try {
        const { request_type, description } = req.body;
        const currentUser = await User.findById(req.user.id);
        if (!currentUser || currentUser.status !== 'approved') {
            return res.status(403).json({ message: "Votre compte doit être approuvé avant de soumettre des demandes." });
        }
        const validTypes = ['School Certificate', 'Transcript', 'Internship Agreement'];
        if (!validTypes.includes(request_type)) {
            return res.status(400).json({ message: "Type de document invalide." });
        }

        const newRequest = new Request({
            request_type,
            description,
            student_id: currentUser._id,
        });

        const savedRequest = await newRequest.save();
        const student = await User.findById(savedRequest.student_id).select('name');

        const admins = await User.find({ role: 'admin' });
        const docMapping = {
            'School Certificate': 'Attestation de scolarité',
            'Transcript': 'Relevé de notes',
            'Internship Agreement': 'Convention de stage'
        };
        const docName = docMapping[request_type] || request_type;

        const notifications = admins.map(admin => ({
            user_id: admin._id,
            sender_id: student._id,
            request_id: savedRequest._id,
            title: "Nouvelle demande soumise",
            message: `${docName} — soumise par ${student.name}.`,
            is_read: false,
        }));
        await Notification.insertMany(notifications);

        res.status(201).json(savedRequest);
    } catch (err) {
        console.error("Erreur Backend sur POST /api/requests :", err);
        res.status(500).json({ message: "Erreur interne du serveur lors de la création de la demande.", error: err.message });
    }
});

// GET /api/requests - Get all requests for the logged-in student
router.get('/', verifyToken, async (req, res) => {
    try {
        const requests = await Request.find({ student_id: req.user.id }).sort({ created_at: -1 });
        res.json(requests);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/requests/:id - Get request details
router.get('/:id', verifyToken, async (req, res) => {
    try {
        const request = await Request.findOne({ _id: req.params.id, student_id: req.user.id });
        if (!request) return res.status(404).json({ message: "Demande introuvable." });
        res.json(request);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/requests/:id - Delete a request
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const deletedRequest = await Request.findOneAndDelete({ _id: req.params.id, student_id: req.user.id });
        if (!deletedRequest) return res.status(404).json({ message: "Demande introuvable ou non autorisée." });
        res.json({ message: "Demande supprimée avec succès." });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
