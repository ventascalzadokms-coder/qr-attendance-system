const express = require('express');
const { getEmployees, createEmployee, deleteEmployee } = require('../controllers/employeeController');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', authMiddleware, getEmployees);
router.post('/', authMiddleware, createEmployee);
router.delete('/:id', authMiddleware, deleteEmployee);

module.exports = router;
