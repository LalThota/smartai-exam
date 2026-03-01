import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Swal from 'sweetalert2';

export default function Departments() {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', colorCode: '#3b82f6' });

    const fetchDepartments = async () => {
        try {
            const res = await api.get('/departments');
            setDepartments(res.data);
        } catch (error) {
            toast.error("Failed to load departments");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/departments', formData);
            toast.success("Department added successfully");
            setIsModalOpen(false);
            setFormData({ name: '', colorCode: '#3b82f6' });
            fetchDepartments();
        } catch (error) {
            toast.error("Failed to add department");
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "This might break existing student associations.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/departments/${id}`);
                toast.success("Department deleted");
                fetchDepartments();
            } catch (error) {
                toast.error("Cannot delete department (Likely in use)");
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Departments</h1>
                    <p className="text-slate-500">Manage college branches and their color codes</p>
                </div>
                <button onClick={() => setIsModalOpen(true)} className="btn-primary flex items-center gap-2">
                    <Plus size={18} /> Add Department
                </button>
            </div>

            {loading ? (
                <div className="text-center p-8 text-slate-500">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {departments.map((dept, idx) => (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.05 }}
                            key={dept.id}
                            className="card flex items-center justify-between border-l-4"
                            style={{ borderLeftColor: dept.colorCode }}
                        >
                            <div className="flex items-center gap-4">
                                <div
                                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-sm"
                                    style={{ backgroundColor: dept.colorCode }}
                                >
                                    {dept.name.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800 text-lg">{dept.name}</h3>
                                    <p className="text-slate-500 text-sm flex items-center gap-2">
                                        Color: <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: dept.colorCode }}></span> {dept.colorCode}
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => handleDelete(dept.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                                <Trash2 size={18} />
                            </button>
                        </motion.div>
                    ))}

                    {departments.length === 0 && (
                        <div className="col-span-full py-12 text-center text-slate-500 border-2 border-dashed border-slate-200 rounded-xl">
                            No departments found. Create one to get started.
                        </div>
                    )}
                </div>
            )}

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden"
                    >
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-xl font-bold text-slate-800">Add Department</h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">×</button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Department Name</label>
                                <input
                                    type="text"
                                    required
                                    className="input-field"
                                    placeholder="e.g. Computer Science"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Color Code (Hex)</label>
                                <div className="flex gap-4">
                                    <input
                                        type="color"
                                        className="h-10 w-20 cursor-pointer rounded border border-slate-200"
                                        value={formData.colorCode}
                                        onChange={e => setFormData({ ...formData, colorCode: e.target.value })}
                                    />
                                    <input
                                        type="text"
                                        required
                                        className="input-field flex-1"
                                        value={formData.colorCode}
                                        onChange={e => setFormData({ ...formData, colorCode: e.target.value })}
                                    />
                                </div>
                                <p className="text-xs text-slate-500 mt-2">This color will be used in the seating heatmap visualization.</p>
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary">Save Department</button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
