
const Department = require('../schemas/Department');
const sendControllerError = require('./controllerError');

exports.createDepartment = async (req, res) => {
    try {
        const department = await Department.create(req.body);
        res.status(201).json(department);
    } catch (error) {
        sendControllerError(res, error, 'Create department');
    }
};

exports.getDepartment = async (req, res) => {
    try {
        const department = await Department.find();
        res.json(department);
    } catch (error) {
        sendControllerError(res, error, 'List departments');
    }
};

exports.getDepartmentById = async (req, res) => {
    try {
        const department = await Department.findById(req.params.id);

        if (!department) {
            return res.status(404).json({ message: 'Department not found' });
        }

        res.json(department);
    } catch (error) {
        sendControllerError(res, error, 'Get department');
    }
};

exports.updateDepartment = async (req, res) => {
    try {
        const department = await Department.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!department) {
            return res.status(404).json({ message: 'Department not found' });
        }

        res.json(department);
    } catch (error) {
        sendControllerError(res, error, 'Update department');
    }
};

exports.deleteDepartment = async (req, res) => {
    try {
        const department = await Department.findByIdAndDelete(req.params.id);

        if (!department) {
            return res.status(404).json({ message: 'Department not found' });
        }

        res.json({ message: 'Department deleted' });
    } catch (error) {
        sendControllerError(res, error, 'Delete department');
    }
};
