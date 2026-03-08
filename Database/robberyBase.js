const { Schema, model } = require('mongoose');

const Database = new Schema({
    guild: String,
    user: String,
    character: Number,
    robberyType: String,
    reward: Number,
    success: Boolean,
    imageUrl: String,
    timestamp: { type: Date, default: Date.now }
});

module.exports = model("robberyBase", Database);
