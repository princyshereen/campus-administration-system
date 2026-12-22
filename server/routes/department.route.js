
const express = require('express');
const router = express.Router();
const { authenticate, authorizeRoles } = require('../middleware/auth');

const {
    createDepartment,
    getDepartment,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
} = require('../controllers/department.controller');

router.post('/department', authenticate, authorizeRoles('admin'), createDepartment);
router.get('/department', authenticate, authorizeRoles('admin'), getDepartment);
router.get('/department/:id', authenticate, authorizeRoles('admin'), getDepartmentById);
router.put('/department/:id', authenticate, authorizeRoles('admin'), updateDepartment);
router.delete('/department/:id', authenticate, authorizeRoles('admin'), deleteDepartment);

module.exports = router;
