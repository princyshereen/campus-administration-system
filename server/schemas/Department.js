const mongoose = require('mongoose');

// Create Department Schema
const departmentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    code: {
        type: String,
        required: true,
        unique: true
    },
    head: {
        type: String,
        required: true
    },
    location: {
        type: String,
        required: true
    }
});

// Create Model
const Department = mongoose.model('Department', departmentSchema);

module.exports = Department;
