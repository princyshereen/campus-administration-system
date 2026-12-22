
const express = require('express');
const router = express.Router();
const { authenticate, authorizeRoles } = require('../middleware/auth');

const {
    createParents,
    getParents,
    getParentsById,
    updateParents,
    deleteParents,
    getOwnParents,
    createOwnParent,
    updateOwnParent
} = require('../controllers/parents.controller');

const denyParentWrite = authorizeRoles();

router.get('/parents/me', authenticate, authorizeRoles('student'), getOwnParents);
router.post('/parents/me', authenticate, authorizeRoles('student'), createOwnParent);
router.put('/parents/me/:id', authenticate, authorizeRoles('student'), updateOwnParent);
router.get('/parents', authenticate, authorizeRoles('admin', 'staff'), getParents);
router.get('/parents/:id', authenticate, authorizeRoles('admin', 'staff'), getParentsById);
router.post('/parents', authenticate, denyParentWrite, createParents);
router.put('/parents/:id', authenticate, denyParentWrite, updateParents);
router.delete('/parents/:id', authenticate, denyParentWrite, deleteParents);

module.exports = router;
