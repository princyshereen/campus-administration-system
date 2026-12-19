const mongoose = require('mongoose');

// Create Staff Schema
const staffSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    role: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    shift: {
        type: String,
        required: true
    }
});

// Create Model
const Staff = mongoose.model('Staff', staffSchema);

module.exports = Staff;
