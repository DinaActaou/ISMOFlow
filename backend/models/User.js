const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  study_year: { type: String, enum: ['1ère année', '2ème année'] },
  study_field: { type: String, enum: ['Développement digital', 'Intelligence Artificielle', 'Infographie', 'Infrastructure'] },
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
