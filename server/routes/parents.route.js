
const express = require('express');
const router = express.Router();

const {
    createParents,
    getParents,
    getParentsById,
    updateParents,
    deleteParents
} = require('../controllers/parents.controller');

// CREATE
router.post('/parents', createParents);

// READ ALL
router.get('/parents', getParents);

// READ ONE
router.get('/parents/:id', getParentsById);

// UPDATE
router.put('/parents/:id', updateParents);

// DELETE
router.delete('/parents/:id', deleteParents);

module.exports = router;
