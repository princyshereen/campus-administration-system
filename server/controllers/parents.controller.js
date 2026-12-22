
const Parents = require('../schemas/Parents');
const Student = require('../schemas/Student');
const sendControllerError = require('./controllerError');
const findByAccountEmail = require('../utils/accountRecord');

const editableParentFields = ['parentName', 'email', 'phone'];

async function findOwnStudent(req) {
    const result = await findByAccountEmail(Student, req.authUser.email);
    if (result.ambiguous) {
        return {
            status: 409,
            message: 'Multiple Student records match this account email.'
        };
    }
    if (!result.record) {
        return { status: 404, message: 'Student record not found.' };
    }
    return { student: result.record };
}

exports.getOwnParents = async (req, res) => {
    try {
        const { student, status, message } = await findOwnStudent(req);
        if (status) return res.status(status).json({ message });

        const parents = await Parents.find({ studentId: student._id });
        return res.json(parents);
    } catch (error) {
        return sendControllerError(res, error, 'Get own parents');
    }
};

exports.createOwnParent = async (req, res) => {
    try {
        const { student, status, message } = await findOwnStudent(req);
        if (status) return res.status(status).json({ message });

        const parent = await Parents.create({
            parentName: req.body?.parentName,
            email: req.body?.email,
            phone: req.body?.phone,
            studentId: student._id
        });
        return res.status(201).json(parent);
    } catch (error) {
        return sendControllerError(res, error, 'Create own parent');
    }
};

exports.updateOwnParent = async (req, res) => {
    try {
        const { student, status, message } = await findOwnStudent(req);
        if (status) return res.status(status).json({ message });

        const updates = {};
        for (const field of editableParentFields) {
            if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) {
                updates[field] = req.body[field];
            }
        }
        if (!Object.keys(updates).length) {
            return res.status(400).json({ message: 'Provide at least one editable Parent field.' });
        }

        const parent = await Parents.findOneAndUpdate(
            { _id: req.params.id, studentId: student._id },
            updates,
            { new: true, runValidators: true }
        );
        if (!parent) return res.status(404).json({ message: 'Parent record not found.' });
        return res.json(parent);
    } catch (error) {
        return sendControllerError(res, error, 'Update own parent');
    }
};

exports.createParents = async (req, res) => {
    try {
        const parent = await Parents.create(req.body);
        res.status(201).json(parent);
    } catch (error) {
        sendControllerError(res, error, 'Create parent');
    }
};

exports.getParents = async (req, res) => {
    try {
        const parents = await Parents.find();
        res.json(parents);
    } catch (error) {
        sendControllerError(res, error, 'List parents');
    }
};

exports.getParentsById = async (req, res) => {
    try {
        const parent = await Parents.findById(req.params.id);

        if (!parent) {
            return res.status(404).json({ message: 'Parent not found' });
        }

        res.json(parent);
    } catch (error) {
        sendControllerError(res, error, 'Get parent');
    }
};

exports.updateParents = async (req, res) => {
    try {
        const parent = await Parents.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!parent) {
            return res.status(404).json({ message: 'Parent not found' });
        }

        res.json(parent);
    } catch (error) {
        sendControllerError(res, error, 'Update parent');
    }
};

exports.deleteParents = async (req, res) => {
    try {
        const parent = await Parents.findByIdAndDelete(req.params.id);

        if (!parent) {
            return res.status(404).json({ message: 'Parent not found' });
        }

        res.json({ message: 'Parent deleted' });
    } catch (error) {
        sendControllerError(res, error, 'Delete parent');
    }
};
