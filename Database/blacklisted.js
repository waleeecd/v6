const { Schema, model } = require('mongoose')

const Database = new Schema({
    guild: String,
    user: String,
    reason: Array,
    blacklisted_roles: Array,
    time: Number,
    original_roles: Array
})

module.exports = model("Blacklisted", Database)
