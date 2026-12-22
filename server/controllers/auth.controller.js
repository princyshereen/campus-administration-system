const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('node:path');
const User = require('../schemas/User');

const COOKIE_NAME = 'token';
const COOKIE_MAX_AGE = 24 * 60 * 60 * 1000;
const PASSWORD_MAX_BYTES = 72;
const PROFILE_PICTURE_MAX_BYTES = 2 * 1024 * 1024;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const roles = ['student', 'staff', 'admin'];
const profilePictureTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp'
};

const profilePictureUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: PROFILE_PICTURE_MAX_BYTES, files: 1, fields: 4, parts: 5 },
    fileFilter(_req, file, callback) {
        const extension = path.extname(file.originalname).toLowerCase();
        if (profilePictureTypes[extension] !== file.mimetype) {
            const error = new Error('Choose a JPG, JPEG, PNG, or WebP image.');
            error.code = 'INVALID_PROFILE_PICTURE_TYPE';
            return callback(error);
        }
        return callback(null, true);
    }
});

function cookieOptions() {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: COOKIE_MAX_AGE,
        path: '/'
    };
}

function createToken(user) {
    return jwt.sign(
        { userId: user._id.toString(), role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );
}

function safeUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture || ''
    };
}

function validImageSignature(file) {
    const { buffer, mimetype } = file;
    if (mimetype === 'image/jpeg') {
        return buffer.length >= 3
            && buffer[0] === 0xff
            && buffer[1] === 0xd8
            && buffer[2] === 0xff;
    }
    if (mimetype === 'image/png') {
        return buffer.length >= 8
            && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    }
    if (mimetype === 'image/webp') {
        return buffer.length >= 12
            && buffer.toString('ascii', 0, 4) === 'RIFF'
            && buffer.toString('ascii', 8, 12) === 'WEBP';
    }
    return false;
}

exports.receiveProfilePicture = (req, res, next) => {
    profilePictureUpload.single('profilePicture')(req, res, (error) => {
        if (!error) return next();
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({ message: 'Profile pictures must be 2 MB or smaller.' });
        }
        if (error.code === 'INVALID_PROFILE_PICTURE_TYPE' || error instanceof multer.MulterError) {
            return res.status(400).json({
                message: error.code === 'INVALID_PROFILE_PICTURE_TYPE'
                    ? error.message
                    : 'Upload one supported profile picture.'
            });
        }
        console.error('Profile picture upload failed:', error.name || 'UnknownError');
        return res.status(500).json({ message: 'Unable to process the profile picture.' });
    });
};

function isValidPassword(password) {
    return typeof password === 'string'
        && password.length >= 8
        && Buffer.byteLength(password, 'utf8') <= PASSWORD_MAX_BYTES;
}

exports.register = async (req, res) => {
    const body = req.body || {};
    const { name, email, password, role } = body;

    if (req.file && !validImageSignature(req.file)) {
        return res.status(400).json({
            message: 'The selected file is not a valid JPG, JPEG, PNG, or WebP image.'
        });
    }
    if (!roles.includes(role)) {
        return res.status(400).json({ message: 'Select a valid account role.' });
    }

    if (
        typeof name !== 'string'
        || !name.trim()
        || name.trim().length > 100
        || typeof email !== 'string'
        || !emailPattern.test(email.trim())
        || !isValidPassword(password)
    ) {
        return res.status(400).json({
            message: 'Provide a name, valid email, and password between 8 and 72 UTF-8 bytes.'
        });
    }

    try {
        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).json({ message: 'An account with that email already exists.' });
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: passwordHash,
            role,
            profilePicture: req.file
                ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
                : ''
        });

        res.cookie(COOKIE_NAME, createToken(user), cookieOptions());
        return res.status(201).json({
            message: 'Registration successful.',
            user: safeUser(user)
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'An account with that email already exists.' });
        }
        console.error('Registration failed:', error.name);
        return res.status(500).json({ message: 'Unable to complete registration.' });
    }
};

exports.login = async (req, res) => {
    const { email, password, role } = req.body || {};
    if (
        typeof email !== 'string'
        || !emailPattern.test(email.trim())
        || typeof password !== 'string'
        || password.length === 0
        || Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES
        || !roles.includes(role)
    ) {
        return res.status(400).json({
            message: 'Provide a valid email, password, and account role.'
        });
    }

    try {
        const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }
        if (user.role !== role) {
            return res.status(401).json({
                message: 'The selected role does not match this account. Choose the registered role.'
            });
        }

        res.cookie(COOKIE_NAME, createToken(user), cookieOptions());
        return res.status(200).json({
            message: 'Login successful.',
            user: safeUser(user)
        });
    } catch (error) {
        console.error('Login failed:', error.name);
        return res.status(500).json({ message: 'Unable to complete login.' });
    }
};

exports.me = async (req, res) => {
    const token = req.cookies && req.cookies[COOKIE_NAME];
    if (!token) {
        return res.status(401).json({ message: 'Authentication required.' });
    }

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (_error) {
        return res.status(401).json({ message: 'Invalid or expired authentication token.' });
    }

    if (!payload.userId || !roles.includes(payload.role)) {
        return res.status(401).json({ message: 'Invalid authentication token.' });
    }

    try {
        const user = await User.findById(payload.userId);
        if (!user) {
            return res.status(401).json({ message: 'Authentication required.' });
        }
        if (user.role !== payload.role) {
            return res.status(401).json({ message: 'Authentication token is no longer valid.' });
        }
        return res.status(200).json({ user: safeUser(user) });
    } catch (error) {
        console.error('Session lookup failed:', error.name);
        return res.status(500).json({ message: 'Unable to verify the current session.' });
    }
};

exports.logout = (_req, res) => {
    res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/'
    });
    return res.status(200).json({ message: 'Logout successful.' });
};
