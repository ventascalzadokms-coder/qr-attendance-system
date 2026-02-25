import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Plus, Trash2, QrCode } from 'lucide-react';
import QRCode from 'react-qr-code';

export default function Employees() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newEmployee, setNewEmployee] = useState({ name: '', position: '' });
    const [selectedQr, setSelectedQr] = useState(null);

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            const response = await api.get('/employees');
            setEmployees(response.data);
        } catch (error) {
            console.error('Failed to fetch employees', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/employees', newEmployee);
            setNewEmployee({ name: '', position: '' });
            setShowModal(false);
            fetchEmployees();
        } catch (error) {
            alert('Failed to create employee');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure?')) return;
        try {
            await api.delete(`/employees/${id}`);
            fetchEmployees();
        } catch (error) {
            alert('Failed to delete');
        }
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Employees</h2>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
                >
                    <Plus size={20} /> Add Employee
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? <p>Loading...</p> : employees.map((emp) => (
                    <div key={emp.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex justify-between items-start">
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">{emp.name}</h3>
                            <p className="text-gray-500 text-sm">{emp.position}</p>
                            <div className="mt-4 flex gap-2">
                                <button
                                    onClick={() => setSelectedQr(emp)}
                                    className="text-blue-600 text-sm flex items-center gap-1 hover:underline"
                                >
                                    <QrCode size={16} /> View QR
                                </button>
                                <button
                                    onClick={() => handleDelete(emp.id)}
                                    className="text-red-600 text-sm flex items-center gap-1 hover:underline ml-3"
                                >
                                    <Trash2 size={16} /> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Create Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h3 className="text-xl font-bold mb-4">Add New Employee</h3>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <input
                                className="w-full p-2 border rounded"
                                placeholder="Name"
                                value={newEmployee.name}
                                onChange={e => setNewEmployee({ ...newEmployee, name: e.target.value })}
                                required
                            />
                            <input
                                className="w-full p-2 border rounded"
                                placeholder="Position"
                                value={newEmployee.position}
                                onChange={e => setNewEmployee({ ...newEmployee, position: e.target.value })}
                            />
                            <div className="flex justify-end gap-2 mt-4">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* QR Modal */}
            {selectedQr && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4" onClick={() => setSelectedQr(null)}>
                    <div className="bg-white rounded-xl p-8 flex flex-col items-center" onClick={e => e.stopPropagation()}>
                        <h3 className="text-xl font-bold mb-4">{selectedQr.name}</h3>
                        <div className="bg-white p-4">
                            <QRCode value={selectedQr.qrCode} />
                        </div>
                        <p className="text-sm text-gray-400 mt-4 break-all">{selectedQr.qrCode}</p>
                        <button onClick={() => setSelectedQr(null)} className="mt-6 text-gray-500 hover:text-gray-800">Close</button>
                    </div>
                </div>
            )}
        </div>
    );
}
