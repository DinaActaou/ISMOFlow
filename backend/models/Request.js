const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
    request_type: {
        type: String,
        required: true,
        enum: ['School Certificate', 'Transcript', 'Internship Agreement']
    },
    description: { type: String },
    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Rejected', 'Ready'],
        default: 'Pending'
    },
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    created_at: { type: Date, default: Date.now },
    processed_at: { type: Date }
});

module.exports = mongoose.model('Request', requestSchema);
