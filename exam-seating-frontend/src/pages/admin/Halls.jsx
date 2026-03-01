import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, LayoutGrid } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Swal from 'sweetalert2';

export default function Halls() {
    const [halls, setHalls] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', rowsCount: 8, columnsCount: 8 });

    const fetchHalls = async () => {
        try {
            const res = await api.get('/halls');
            setHalls(res.data);
        } catch (error) {
            toast.error("Failed to load halls");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchHalls(); }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await api.post('/halls', formData);
            toast.success("Hall configured successfully");
            setIsAddOpen(false);
            setFormData({ name: '', rowsCount: 8, columnsCount: 8 });
            fetchHalls();
        } catch (error) {
            toast.error("Failed to add hall");
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "This might break existing seating arrangements.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/halls/${id}`);
                toast.success("Hall deleted");
                fetchHalls();
            } catch (error) {
                toast.error("Cannot delete hall. Likely in use.");
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Exam Halls</h1>
                    <p className="text-slate-500">Configure hall capacities and grid matrix dimensions</p>
                </div>
                <button onClick={() => setIsAddOpen(true)} className="btn-primary flex items-center gap-2">
                    <Plus size={18} /> Add Hall
                </button>
            </div>

            {loading ? (
                <div className="text-center p-8 text-slate-500">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {halls.map((hall, idx) => (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            key={hall.id}
                            className="card group hover:border-primary-200 transition-colors"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 rounded-lg bg-indigo-50 text-indigo-600">
                                        <LayoutGrid size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800 text-lg">{hall.name}</h3>
                                        <p className="text-sm font-medium text-slate-500">Total Capacity: <span className="text-primary-600">{hall.capacity}</span> seats</p>
                                    </div>
                                </div>
                                <button onClick={() => handleDelete(hall.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div className="bg-slate-50 rounded-lg p-4 border border-slate-100 flex justify-between items-center text-sm">
                                <div className="text-center">
                                    <p className="text-slate-500 mb-1">Rows</p>
                                    <p className="font-bold text-slate-800 text-lg">{hall.rowsCount}</p>
                                </div>
                                <div className="text-slate-300">×</div>
                                <div className="text-center">
                                    <p className="text-slate-500 mb-1">Columns</p>
                                    <p className="font-bold text-slate-800 text-lg">{hall.columnsCount}</p>
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    {halls.length === 0 && (
                        <div className="col-span-full py-12 text-center text-slate-500 border-2 border-dashed border-slate-200 rounded-xl">
                            No exam halls configured. Add one to start generating seating plans.
                        </div>
                    )}
                </div>
            )}

            {/* Add Modal */}
            {isAddOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-xl shadow-xl w-full max-w-md">
                        <div className="p-6 border-b border-slate-100 flex justify-between">
                            <h2 className="text-xl font-bold">Configure New Hall</h2>
                            <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-600">×</button>
                        </div>
                        <form onSubmit={handleAdd} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Hall Name/Identifier</label>
                                <input type="text" required className="input-field" placeholder="e.g. Block A Space 101" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Grid Rows</label>
                                    <input type="number" min="1" max="50" required className="input-field" value={formData.rowsCount} onChange={e => setFormData({ ...formData, rowsCount: parseInt(e.target.value) })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Grid Columns</label>
                                    <input type="number" min="1" max="50" required className="input-field" value={formData.columnsCount} onChange={e => setFormData({ ...formData, columnsCount: parseInt(e.target.value) })} />
                                </div>
                            </div>
                            <div className="bg-primary-50 text-primary-700 p-3 rounded-lg text-sm flex items-center gap-2 border border-primary-100">
                                <LayoutGrid size={16} /> Total Available Seats: <span className="font-bold">{formData.rowsCount * formData.columnsCount || 0}</span>
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={() => setIsAddOpen(false)} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary">Save Grid</button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
