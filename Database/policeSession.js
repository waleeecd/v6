const mongoose = require('mongoose');

const policeSessionSchema = new mongoose.Schema({
    guild: { type: String, required: true },
    user: { type: String, required: true },
    character: { type: Number, required: true },
    sessionToken: { type: String, required: true, unique: true },
    createdAt: { type: Date, default: Date.now },
    lastActivity: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true }
});

policeSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('PoliceSession', policeSessionSchema);
