const mongoose = require('mongoose');

// Create Student Schema
const studentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    age: {
        type: Number,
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
    resumeFilename: {
        type: String,
        select: false
    },
    resumeOriginalName: {
        type: String,
        select: false
    },
    resumeData: {
        type: Buffer,
        select: false
    }
});

// Create Model
const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
