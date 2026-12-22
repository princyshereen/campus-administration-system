const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const multer = require('multer');
const Student = require('../schemas/Student');
const User = require('../schemas/User');

const RESUME_DIRECTORY = path.resolve(__dirname, '..', 'uploads', 'resumes');
const STORED_FILENAME_PATTERN = /^[a-f0-9]{32}\.pdf$/;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const storage = multer.diskStorage({
    destination(_req, _file, callback) {
        fs.mkdir(RESUME_DIRECTORY, { recursive: true }, (error) => {
            callback(error, RESUME_DIRECTORY);
        });
    },
    filename(_req, _file, callback) {
        callback(null, `${crypto.randomBytes(16).toString('hex')}.pdf`);
    }
});

const resumeUpload = multer({
    storage,
    limits: { fileSize: MAX_FILE_SIZE, files: 1, fields: 0, parts: 1 },
    fileFilter(_req, file, callback) {
        if (
            path.extname(file.originalname).toLowerCase() !== '.pdf'
            || file.mimetype !== 'application/pdf'
        ) {
            const error = new Error('Choose a PDF file to upload.');
            error.code = 'INVALID_RESUME_TYPE';
            return callback(error);
        }
        return callback(null, true);
    }
});

function sendFailure(res, error, operation) {
    if (error && error.code === 'AMBIGUOUS_STUDENT_EMAIL') {
        return res.status(409).json({
            message: 'Multiple Student records match this account email. Contact an administrator.'
        });
    }
    console.error(`${operation} failed:`, error && error.name ? error.name : 'UnknownError');
    return res.status(500).json({ message: 'Unable to process the resume request.' });
}

async function findOwnStudent(req) {
    const escapedEmail = req.authUser.email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const students = await Student.find({
        email: { $regex: `^${escapedEmail}$`, $options: 'i' }
    }).select('+resumeFilename +resumeOriginalName').limit(2);
    if (students.length > 1) {
        const error = new Error('Student account email is not unique.');
        error.code = 'AMBIGUOUS_STUDENT_EMAIL';
        throw error;
    }
    return students[0] || null;
}

async function hasResumeFile(record) {
    const filePath = safeResumePath(record && record.resumeFilename);
    if (!filePath) return false;
    try {
        return (await fs.promises.stat(filePath)).isFile();
    } catch (error) {
        if (error.code === 'ENOENT') return false;
        throw error;
    }
}

async function findOwnResumeOwner(req) {
    const student = await findOwnStudent(req);
    if (student && await hasResumeFile(student)) return student;

    const user = await User.findById(req.authUser._id)
        .select('+resumeFilename +resumeOriginalName');
    return user || student;
}

async function findStudentResumeOwner(student) {
    if (await hasResumeFile(student)) return student;

    const escapedEmail = student.email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const user = await User.findOne({
        email: { $regex: `^${escapedEmail}$`, $options: 'i' }
    }).select('+resumeFilename +resumeOriginalName');
    return user && await hasResumeFile(user) ? user : student;
}

function findStudentById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) return Promise.resolve(null);
    return Student.findById(id).select('+resumeFilename +resumeOriginalName');
}

function safeResumePath(filename) {
    if (typeof filename !== 'string' || !STORED_FILENAME_PATTERN.test(filename)) {
        return null;
    }
    const filePath = path.resolve(RESUME_DIRECTORY, filename);
    return path.dirname(filePath) === RESUME_DIRECTORY ? filePath : null;
}

async function removeResumeFile(filename) {
    const filePath = safeResumePath(filename);
    if (!filePath) return;
    try {
        await fs.promises.unlink(filePath);
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
    }
}

async function resumeMetadata(student) {
    const filePath = safeResumePath(student.resumeFilename);
    if (!filePath) return { uploaded: false, originalName: null };
    try {
        const fileInfo = await fs.promises.stat(filePath);
        return {
            uploaded: fileInfo.isFile(),
            originalName: fileInfo.isFile() ? student.resumeOriginalName : null
        };
    } catch (error) {
        if (error.code === 'ENOENT') return { uploaded: false, originalName: null };
        throw error;
    }
}

async function hasPdfSignature(filePath) {
    const handle = await fs.promises.open(filePath, 'r');
    try {
        const header = Buffer.alloc(5);
        const { bytesRead } = await handle.read(header, 0, header.length, 0);
        return bytesRead === header.length && header.toString('ascii') === '%PDF-';
    } finally {
        await handle.close();
    }
}

async function replaceResume(req, res, student) {
    const uploadedFilename = req.file.filename;
    const uploadedPath = safeResumePath(uploadedFilename);
    if (!uploadedPath || !(await hasPdfSignature(uploadedPath))) {
        await removeResumeFile(uploadedFilename);
        return res.status(400).json({ message: 'The selected file is not a valid PDF.' });
    }

    const previousFilename = student.resumeFilename;
    const originalName = path
        .basename(req.file.originalname.replace(/\\/g, '/'))
        .replace(/[\u0000-\u001f\u007f"]/g, '_')
        .slice(0, 180);

    student.resumeFilename = uploadedFilename;
    student.resumeOriginalName = originalName;
    try {
        await student.save();
    } catch (error) {
        try {
            await removeResumeFile(uploadedFilename);
        } catch (cleanupError) {
            console.error('Unable to remove an unreferenced resume file:', cleanupError.name);
        }
        throw error;
    }

    if (previousFilename && previousFilename !== uploadedFilename) {
        try {
            await removeResumeFile(previousFilename);
        } catch (error) {
            console.error('Resume replacement cleanup failed:', error.name);
            return res.status(500).json({
                message: 'Resume was replaced, but the previous file could not be removed.'
            });
        }
    }

    return res.status(200).json({
        message: 'Resume uploaded successfully.',
        resume: { uploaded: true, originalName }
    });
}

async function sendResumeFile(res, student, download) {
    const filePath = safeResumePath(student.resumeFilename);
    if (!filePath) {
        return res.status(404).json({ message: 'No resume has been uploaded.' });
    }

    try {
        const fileInfo = await fs.promises.stat(filePath);
        if (!fileInfo.isFile()) {
            return res.status(404).json({ message: 'The uploaded resume file is unavailable.' });
        }
    } catch (error) {
        if (error.code === 'ENOENT') {
            return res.status(404).json({ message: 'The uploaded resume file is unavailable.' });
        }
        throw error;
    }

    res.type('application/pdf');
    res.setHeader(
        'Content-Disposition',
        `${download ? 'attachment' : 'inline'}; filename="resume.pdf"`
    );
    const stream = fs.createReadStream(filePath);
    stream.on('error', (error) => {
        console.error('Resume file read failed:', error.name);
        if (!res.headersSent) {
            res.status(error.code === 'ENOENT' ? 404 : 500).json({
                message: error.code === 'ENOENT'
                    ? 'The uploaded resume file is unavailable.'
                    : 'Unable to read the uploaded resume.'
            });
        } else {
            res.destroy(error);
        }
    });
    return stream.pipe(res);
}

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

    if (!payload.userId || !payload.role) {
        return res.status(401).json({ message: 'Invalid authentication token.' });
    }

    try {
        const user = await User.findById(payload.userId);
        if (!user || user.role !== payload.role) {
            return res.status(401).json({ message: 'Authentication token is no longer valid.' });
        }
        req.authUser = user;
        return next();
    } catch (error) {
        return sendFailure(res, error, 'Resume authentication');
    }
};

exports.requireStudentAdmin = (req, res, next) => {
    if (req.authUser.role !== 'admin') {
        return res.status(403).json({
            message: 'You do not have permission to access this student resume.'
        });
    }
    return next();
};

exports.requireStudent = (req, res, next) => {
    if (req.authUser.role !== 'student') {
        return res.status(403).json({
            message: 'Only students can manage their own resume.'
        });
    }
    return next();
};

exports.forbidStudentResumeChanges = (_req, res) => {
    return res.status(403).json({
        message: 'Only students can upload or replace their own resumes.'
    });
};

exports.receiveUpload = (req, res, next) => {
    resumeUpload.single('resume')(req, res, (error) => {
        if (!error) return next();
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({ message: 'Resume files must be 5 MB or smaller.' });
        }
        if (error.code === 'INVALID_RESUME_TYPE' || error instanceof multer.MulterError) {
            return res.status(400).json({
                message: error.code === 'INVALID_RESUME_TYPE'
                    ? error.message
                    : 'Upload one PDF file using the resume field.'
            });
        }
        return sendFailure(res, error, 'Resume upload');
    });
};

exports.getOwnResume = async (req, res) => {
    try {
        const owner = await findOwnResumeOwner(req);
        if (!owner) {
            return res.status(404).json({
                message: 'The authenticated account could not be found.'
            });
        }
        return res.json(await resumeMetadata(owner));
    } catch (error) {
        return sendFailure(res, error, 'Get own resume');
    }
};

async function saveOwnResume(req, res, replacing) {
    if (!req.file) {
        return res.status(400).json({ message: 'Choose a PDF file before uploading.' });
    }
    try {
        const owner = await findOwnResumeOwner(req);
        if (!owner) {
            await removeResumeFile(req.file.filename);
            return res.status(404).json({
                message: 'The authenticated account could not be found.'
            });
        }
        const hasExistingResume = await hasResumeFile(owner);
        if (hasExistingResume !== replacing) {
            await removeResumeFile(req.file.filename);
            return res.status(409).json({
                message: replacing
                    ? 'There is no existing resume to replace. Upload a resume first.'
                    : 'A resume already exists. Use Replace to upload a new version.'
            });
        }
        return await replaceResume(req, res, owner);
    } catch (error) {
        if (req.file) {
            try {
                await removeResumeFile(req.file.filename);
            } catch (cleanupError) {
                console.error('Unable to remove an unreferenced resume file:', cleanupError.name);
            }
        }
        return sendFailure(res, error, 'Upload own resume');
    }
}

exports.uploadOwnResume = (req, res) => saveOwnResume(req, res, false);

exports.replaceOwnResume = (req, res) => saveOwnResume(req, res, true);

exports.getOwnResumeFile = async (req, res) => {
    try {
        const owner = await findOwnResumeOwner(req);
        if (!owner) {
            return res.status(404).json({
                message: 'The authenticated account could not be found.'
            });
        }
        return await sendResumeFile(res, owner, req.query.download === '1');
    } catch (error) {
        return sendFailure(res, error, 'Read own resume');
    }
};

exports.getStudentResume = async (req, res) => {
    try {
        const student = await findStudentById(req.params.id);
        if (!student) return res.status(404).json({ message: 'Student not found.' });
        return res.json(await resumeMetadata(await findStudentResumeOwner(student)));
    } catch (error) {
        return sendFailure(res, error, 'Get student resume');
    }
};

exports.uploadStudentResume = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'Choose a PDF file before uploading.' });
    }
    try {
        const student = await findStudentById(req.params.id);
        if (!student) {
            await removeResumeFile(req.file.filename);
            return res.status(404).json({ message: 'Student not found.' });
        }
        return await replaceResume(req, res, student);
    } catch (error) {
        if (req.file) {
            try {
                await removeResumeFile(req.file.filename);
            } catch (cleanupError) {
                console.error('Unable to remove an unreferenced resume file:', cleanupError.name);
            }
        }
        return sendFailure(res, error, 'Upload student resume');
    }
};

exports.getStudentResumeFile = async (req, res) => {
    try {
        const student = await findStudentById(req.params.id);
        if (!student) return res.status(404).json({ message: 'Student not found.' });
        return await sendResumeFile(
            res,
            await findStudentResumeOwner(student),
            req.query.download === '1'
        );
    } catch (error) {
        return sendFailure(res, error, 'Read student resume');
    }
};
