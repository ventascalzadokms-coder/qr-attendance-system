const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const crypto = require('crypto');

const getEmployees = async (req, res) => {
    try {
        const employees = await prisma.employee.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json(employees);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const createEmployee = async (req, res) => {
    try {
        const { name, position } = req.body;
        // Generate a unique QR code string (could be UUID or something simpler)
        const qrCode = crypto.randomUUID();

        const employee = await prisma.employee.create({
            data: {
                name,
                position,
                qrCode
            }
        });
        res.status(201).json(employee);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.employee.delete({ where: { id: parseInt(id) } });
        res.json({ message: 'Employee deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
}

module.exports = { getEmployees, createEmployee, deleteEmployee };
