
const express = require("express");
const router = express.Router();

const {
    createStudent,
    getStudents,
    getStudentById,
    updateStudent,
    deleteStudent
} = require("../controllers/student.controller.js");

// CREATE
router.post("/students", createStudent);

// READ ALL
router.get("/students", getStudents);

// READ ONE
router.get("/students/:id", getStudentById);

// UPDATE
router.put("/students/:id", updateStudent);

// DELETE
router.delete("/students/:id", deleteStudent);

module.exports = router;
