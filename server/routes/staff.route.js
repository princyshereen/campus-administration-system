
const express = require("express");
const router = express.Router();

const {
    createStaff,
    getStaff,
    getStaffById,
    updateStaff,
    deleteStaff
} = require("../controllers/staff.controller.js");

// CREATE
router.post("/staff", createStaff);

// READ ALL
router.get("/staff", getStaff);

// READ ONE
router.get("/staff/:id", getStaffById);

// UPDATE
router.put("/staff/:id", updateStaff);

// DELETE
router.delete("/staff/:id", deleteStaff);

module.exports = router;
