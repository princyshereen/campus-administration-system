
const express = require("express");
const router = express.Router();
const { authenticate, authorizeRoles } = require("../middleware/auth");

const studentResume = require("../controllers/studentResume.controller.js");
const {
    createStudent,
    getStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    createOwnStudent,
    getOwnStudent,
    updateOwnStudent
} = require("../controllers/student.controller.js");

const denyStudentWrite = authorizeRoles();

router.get(
    "/students/me/resume",
    studentResume.authenticate,
    studentResume.requireStudent,
    studentResume.getOwnResume
);
router.post(
    "/students/me/resume",
    studentResume.authenticate,
    studentResume.requireStudent,
    studentResume.receiveUpload,
    studentResume.uploadOwnResume
);
router.put(
    "/students/me/resume",
    studentResume.authenticate,
    studentResume.requireStudent,
    studentResume.receiveUpload,
    studentResume.replaceOwnResume
);
router.get(
    "/students/me/resume/file",
    studentResume.authenticate,
    studentResume.requireStudent,
    studentResume.getOwnResumeFile
);
router.get(
    "/students/:id/resume",
    studentResume.authenticate,
    studentResume.requireStudentAdmin,
    studentResume.getStudentResume
);
router.post(
    "/students/:id/resume",
    studentResume.authenticate,
    studentResume.requireStudentAdmin,
    studentResume.forbidStudentResumeChanges
);
router.get(
    "/students/:id/resume/file",
    studentResume.authenticate,
    studentResume.requireStudentAdmin,
    studentResume.getStudentResumeFile
);

router.post("/students/me", authenticate, authorizeRoles("student"), createOwnStudent);
router.get("/students/me", authenticate, authorizeRoles("student"), getOwnStudent);
router.put("/students/me", authenticate, authorizeRoles("student"), updateOwnStudent);

router.post("/students", authenticate, denyStudentWrite, createStudent);
router.get("/students", authenticate, authorizeRoles("admin", "staff"), getStudents);
router.get("/students/:id", authenticate, authorizeRoles("admin", "staff"), getStudentById);
router.put("/students/:id", authenticate, denyStudentWrite, updateStudent);
router.delete("/students/:id", authenticate, denyStudentWrite, deleteStudent);

module.exports = router;
