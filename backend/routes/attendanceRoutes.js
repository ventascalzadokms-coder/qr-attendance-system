const express = require('express');
const { scanQRCode, getAttendance } = require('../controllers/attendanceController');
const { exportAttendance } = require('../controllers/exportController');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/scan', scanQRCode);
router.get('/export', authMiddleware, exportAttendance);
router.get('/', authMiddleware, getAttendance);

module.exports = router;
