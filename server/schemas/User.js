const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 100
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    password: {
        type: String,
        required: true,
        minlength: 8,
        select: false
    },
    role: {
        type: String,
        enum: ['student', 'staff', 'admin'],
        required: true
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
    },
    profilePicture: {
        type: String,
        default: ''
    }
},{timestamps: true});

userSchema.set('toJSON', {
    transform(_document, result) {
        delete result.password;
        delete result.__v;
        return result;
    }
});

module.exports = mongoose.model('User', userSchema);
