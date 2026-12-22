function sendControllerError(res, error, operation) {
    if (error && error.code === 11000) {
        return res.status(409).json({ message: 'A record with that value already exists.' });
    }
    if (error && ['ValidationError', 'CastError'].includes(error.name)) {
        return res.status(400).json({ message: 'Invalid record data.' });
    }

    console.error(`${operation} failed:`, error && error.name ? error.name : 'UnknownError');
    return res.status(500).json({ message: 'An unexpected server error occurred.' });
}

module.exports = sendControllerError;
