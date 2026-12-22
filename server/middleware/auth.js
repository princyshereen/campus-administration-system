const jwt = require('jsonwebtoken');
const User = require('../schemas/User');

exports.authenticate = async (req, res, next) => {
    const token = req.cookies && req.cookies.token;
    if (!token) {
        return res.status(401).json({ message: 'Authentication required.' });
    }

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (_error) {
        return res.status(401).json({ message: 'Invalid or expired authentication token.' });
    }

    if (
        !payload
        || typeof payload !== 'object'
        || typeof payload.userId !== 'string'
        || typeof payload.role !== 'string'
    ) {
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
        req.authUser = user;
        return next();
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(401).json({ message: 'Invalid authentication token.' });
        }
        console.error('Authentication lookup failed:', error.name || 'UnknownError');
        return res.status(500).json({ message: 'Unable to verify the current session.' });
    }
};

exports.authorizeRoles = (...allowedRoles) => (req, res, next) => {
    if (!req.authUser) {
        return res.status(401).json({ message: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.authUser.role)) {
        return res.status(403).json({
            message: 'You do not have permission to perform this operation.'
        });
    }
    return next();
};
