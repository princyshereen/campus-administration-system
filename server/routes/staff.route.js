
const express = require("express");
const router = express.Router();
const { authenticate, authorizeRoles } = require("../middleware/auth");

const {
    createStaff,
    getStaff,
    getStaffById,
    updateStaff,
    deleteStaff,
    createOwnStaff,
    getOwnStaff,
    updateOwnStaff
} = require("../controllers/staff.controller.js");

const denyStaffWrite = authorizeRoles();

router.post("/staff/me", authenticate, authorizeRoles("staff"), createOwnStaff);
router.get("/staff/me", authenticate, authorizeRoles("staff"), getOwnStaff);
router.put("/staff/me", authenticate, authorizeRoles("staff"), updateOwnStaff);
router.get("/staff", authenticate, authorizeRoles("admin"), getStaff);
router.get("/staff/:id", authenticate, authorizeRoles("admin"), getStaffById);
router.post("/staff", authenticate, denyStaffWrite, createStaff);
router.put("/staff/:id", authenticate, denyStaffWrite, updateStaff);
router.delete("/staff/:id", authenticate, denyStaffWrite, deleteStaff);

module.exports = router;
