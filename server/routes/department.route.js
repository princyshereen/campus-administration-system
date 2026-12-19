
const express = require('express');
const router = express.Router();

const {
    createDepartment,
    getDepartment,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
} = require('../controllers/department.controller');

// CREATE
router.post('/department', createDepartment);

// READ ALL
router.get('/department', getDepartment);

// READ ONE
router.get('/department/:id', getDepartmentById);

// UPDATE
router.put('/department/:id', updateDepartment);

// DELETE
router.delete('/department/:id', deleteDepartment);

module.exports = router;
