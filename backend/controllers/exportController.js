const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const ExcelJS = require('exceljs');

const exportAttendance = async (req, res) => {
    try {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Attendance');

        worksheet.columns = [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Employee', key: 'employee', width: 30 },
            { header: 'Type', key: 'type', width: 10 },
            { header: 'Date', key: 'date', width: 15 },
            { header: 'Time', key: 'time', width: 15 },
            { header: 'Device ID', key: 'deviceId', width: 20 },
        ];

        const records = await prisma.attendanceRecord.findMany({
            include: { employee: true },
            orderBy: { timestamp: 'desc' }
        });

        records.forEach(record => {
            worksheet.addRow({
                id: record.id,
                employee: record.employee.name,
                type: record.type,
                date: new Date(record.timestamp).toLocaleDateString(),
                time: new Date(record.timestamp).toLocaleTimeString(),
                deviceId: record.deviceId || 'N/A'
            });
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=attendance.xlsx');

        await workbook.xlsx.write(res);
        res.end();

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = { exportAttendance };
