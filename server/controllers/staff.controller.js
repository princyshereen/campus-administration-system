const Staff = require('../schemas/Staff');
const sendControllerError = require('./controllerError');
const findByAccountEmail = require('../utils/accountRecord');

const editableStaffFields = ['name', 'role', 'department', 'shift'];

exports.createOwnStaff = async (req, res) => {
    try {
        const { record, ambiguous } = await findByAccountEmail(
            Staff,
            req.authUser.email
        );
        if (ambiguous) {
            return res.status(409).json({
                message: 'Multiple Staff records match this account email.'
            });
        }
        if (record) {
            return res.status(409).json({
                message: 'A Staff record already exists for this account.'
            });
        }

        const staff = await Staff.create({
            name: req.body?.name,
            role: req.body?.role,
            department: req.body?.department,
            shift: req.body?.shift,
            email: req.authUser.email
        });
        return res.status(201).json(staff);
    } catch (error) {
        return sendControllerError(res, error, 'Create own staff');
    }
};

exports.getOwnStaff = async (req, res) => {
    try {
        const { record: staff, ambiguous } = await findByAccountEmail(
            Staff,
            req.authUser.email
        );
        if (ambiguous) {
            return res.status(409).json({
                message: 'Multiple Staff records match this account email.'
            });
        }
        if (!staff) return res.status(404).json({ message: 'Staff record not found.' });
        return res.json(staff);
    } catch (error) {
        return sendControllerError(res, error, 'Get own staff');
    }
};

exports.updateOwnStaff = async (req, res) => {
    try {
        const { record: staff, ambiguous } = await findByAccountEmail(
            Staff,
            req.authUser.email
        );
        if (ambiguous) {
            return res.status(409).json({
                message: 'Multiple Staff records match this account email.'
            });
        }
        if (!staff) return res.status(404).json({ message: 'Staff record not found.' });

        const updates = {};
        for (const field of editableStaffFields) {
            if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) {
                updates[field] = req.body[field];
            }
        }
        if (!Object.keys(updates).length) {
            return res.status(400).json({ message: 'Provide at least one editable Staff field.' });
        }

        const updatedStaff = await Staff.findByIdAndUpdate(staff._id, updates, {
            new: true,
            runValidators: true
        });
        if (!updatedStaff) return res.status(404).json({ message: 'Staff record not found.' });
        return res.json(updatedStaff);
    } catch (error) {
        return sendControllerError(res, error, 'Update own staff');
    }
};

exports.createStaff = async (req, res) => {
    try {
        const staff = await Staff.create(req.body);
        res.status(201).json(staff);
    } catch (error) {
        sendControllerError(res, error, 'Create staff');
    }
};

exports.getStaff = async (req, res) => {
    try {
        const staff = await Staff.find();
        res.json(staff);
    } catch (error) {
        sendControllerError(res, error, 'List staff');
    }
};

exports.getStaffById = async (req, res) => {
    try {
        const staff = await Staff.findById(req.params.id);
        if (!staff) return res.status(404).json({ message: 'Staff not found' });
        res.json(staff);
    } catch (error) {
        sendControllerError(res, error, 'Get staff');
    }
};

exports.updateStaff = async (req, res) => {
    try {
        const staff = await Staff.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!staff) return res.status(404).json({ message: 'Staff not found' });
        res.json(staff);
    } catch (error) {
        sendControllerError(res, error, 'Update staff');
    }
};

exports.deleteStaff = async (req, res) => {
    try {
        const staff = await Staff.findByIdAndDelete(req.params.id);
        if (!staff) return res.status(404).json({ message: 'Staff not found' });
        res.json({ message: 'Staff deleted' });
    } catch (error) {
        sendControllerError(res, error, 'Delete staff');
    }
};
