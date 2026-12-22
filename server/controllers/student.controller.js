const Student = require('../schemas/Student');
const sendControllerError = require('./controllerError');
const findByAccountEmail = require('../utils/accountRecord');

const editableStudentFields = ['name', 'age', 'department'];

exports.createOwnStudent = async (req, res) => {
    try {
        const { record, ambiguous } = await findByAccountEmail(
            Student,
            req.authUser.email
        );
        if (ambiguous) {
            return res.status(409).json({
                message: 'Multiple Student records match this account email.'
            });
        }
        if (record) {
            return res.status(409).json({
                message: 'A Student record already exists for this account.'
            });
        }

        const student = await Student.create({
            name: req.body?.name,
            age: req.body?.age,
            department: req.body?.department,
            email: req.authUser.email
        });
        return res.status(201).json(student);
    } catch (error) {
        return sendControllerError(res, error, 'Create own student');
    }
};

exports.getOwnStudent = async (req, res) => {
    try {
        const { record: student, ambiguous } = await findByAccountEmail(
            Student,
            req.authUser.email
        );
        if (ambiguous) {
            return res.status(409).json({
                message: 'Multiple Student records match this account email.'
            });
        }
        if (!student) return res.status(404).json({ message: 'Student record not found.' });
        return res.json(student);
    } catch (error) {
        return sendControllerError(res, error, 'Get own student');
    }
};

exports.updateOwnStudent = async (req, res) => {
    try {
        const { record: student, ambiguous } = await findByAccountEmail(
            Student,
            req.authUser.email
        );
        if (ambiguous) {
            return res.status(409).json({
                message: 'Multiple Student records match this account email.'
            });
        }
        if (!student) return res.status(404).json({ message: 'Student record not found.' });

        const updates = {};
        for (const field of editableStudentFields) {
            if (Object.prototype.hasOwnProperty.call(req.body || {}, field)) {
                updates[field] = req.body[field];
            }
        }
        if (!Object.keys(updates).length) {
            return res.status(400).json({ message: 'Provide at least one editable Student field.' });
        }

        const updatedStudent = await Student.findByIdAndUpdate(student._id, updates, {
            new: true,
            runValidators: true
        });
        if (!updatedStudent) return res.status(404).json({ message: 'Student record not found.' });
        return res.json(updatedStudent);
    } catch (error) {
        return sendControllerError(res, error, 'Update own student');
    }
};

exports.createStudent = async (req, res) => {
    try {
        const studentData = { ...req.body };
        delete studentData.resumeFilename;
        delete studentData.resumeOriginalName;
        delete studentData.resumeData;
        const student = await Student.create(studentData);
        res.status(201).json(student);
    } catch (error) {
        sendControllerError(res, error, 'Create student');
    }
};

exports.getStudents = async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (error) {
        sendControllerError(res, error, 'List students');
    }
};

exports.getStudentById = async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) return res.status(404).json({ message: 'Student not found' });
        res.json(student);
    } catch (error) {
        sendControllerError(res, error, 'Get student');
    }
};

exports.updateStudent = async (req, res) => {
    try {
        const studentData = { ...req.body };
        delete studentData.resumeFilename;
        delete studentData.resumeOriginalName;
        delete studentData.resumeData;
        const student = await Student.findByIdAndUpdate(req.params.id, studentData, {
            new: true,
            runValidators: true
        });
        if (!student) return res.status(404).json({ message: 'Student not found' });
        res.json(student);
    } catch (error) {
        sendControllerError(res, error, 'Update student');
    }
};

exports.deleteStudent = async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) return res.status(404).json({ message: 'Student not found' });
        res.json({ message: 'Student deleted' });
    } catch (error) {
        sendControllerError(res, error, 'Delete student');
    }
};
