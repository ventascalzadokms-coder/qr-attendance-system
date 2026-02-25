const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const scanQRCode = async (req, res) => {
    try {
        const { qrCode } = req.body;
        const deviceToken = req.header('x-device-token');

        // Simple device validation (in a real app, manage devices in DB)
        if (deviceToken !== process.env.DEVICE_TOKEN) {
            return res.status(403).json({ message: 'Unauthorized device' });
        }

        const employee = await prisma.employee.findUnique({
            where: { qrCode }
        });

        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        if (!employee.isActive) {
            return res.status(403).json({ message: 'Employee is inactive' });
        }

        // Find last attendance record
        const lastRecord = await prisma.attendanceRecord.findFirst({
            where: { employeeId: employee.id },
            orderBy: { timestamp: 'desc' }
        });

        let type = 'IN';
        if (lastRecord && lastRecord.type === 'IN') {
            const now = new Date();
            const lastTime = new Date(lastRecord.timestamp);
            // Debounce: prevent double scan within 1 minute
            if (now - lastTime < 60000) {
                return res.status(429).json({ message: 'Duplicate scan. Please wait.' });
            }
            type = 'OUT';
        }

        const record = await prisma.attendanceRecord.create({
            data: {
                employeeId: employee.id,
                type,
                deviceId: deviceToken
            }
        });

        res.json({
            message: `Registered ${type} for ${employee.name}`,
            record
        });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getAttendance = async (req, res) => {
    try {
        const records = await prisma.attendanceRecord.findMany({
            include: { employee: true },
            orderBy: { timestamp: 'desc' },
            take: 100 // Limit for now
        });
        res.json(records);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
}

module.exports = { scanQRCode, getAttendance };
