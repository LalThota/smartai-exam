import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Trash2, Settings, Users, ArrowRight, Grid } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Swal from 'sweetalert2';

export default function Exams() {
    const [exams, setExams] = useState([]);
    const [halls, setHalls] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    // Modals
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isGenerateOpen, setIsGenerateOpen] = useState(false);

    // Forms
    const [formData, setFormData] = useState({ name: '', date: '' });
    const [genData, setGenData] = useState({ examId: '', hallId: '', studentIds: [], departmentSubjects: {} });
    const [generating, setGenerating] = useState(false);
    const [uniqueDepartments, setUniqueDepartments] = useState([]);

    const fetchData = async () => {
        try {
            const [exRes, hdRes, stRes] = await Promise.all([
                api.get('/exams'),
                api.get('/halls'),
                api.get('/students')
            ]);
            setExams(exRes.data);
            setHalls(hdRes.data);
            setStudents(stRes.data);
        } catch (error) {
            toast.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            await api.post('/exams', formData);
            toast.success("Exam created");
            setIsAddOpen(false);
            setFormData({ name: '', date: '' });
            fetchData();
        } catch (error) {
            toast.error("Failed to create exam");
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "This deletes associated seating data too.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/exams/${id}`);
                toast.success("Exam deleted");
                fetchData();
            } catch (error) {
                toast.error("Cannot delete exam");
            }
        }
    };

    const openGenerateModal = (examId) => {
        const deptsMap = new Map();
        students.forEach(s => {
            if (s.department && !deptsMap.has(s.department.id)) {
                deptsMap.set(s.department.id, s.department);
            }
        });
        setUniqueDepartments(Array.from(deptsMap.values()));

        setGenData({ examId, hallId: '', studentIds: students.map(s => s.id), departmentSubjects: {} }); // Defaults to all students for demo
        setIsGenerateOpen(true);
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        setGenerating(true);
        try {
            await api.post('/seating/generate', genData);
            toast.success("Algos generated seating matrix successfully!");
            setIsGenerateOpen(false);
            navigate(`/admin/seating/${genData.examId}/hall/${genData.hallId}`); // redirect to visualizer
        } catch (error) {
            toast.error(error.response?.data?.error || "Generation failed. Probably capacity exceeded.");
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Exams & Seating</h1>
                    <p className="text-slate-500">Create exams and trigger AI seating generation</p>
                </div>
                <button onClick={() => setIsAddOpen(true)} className="btn-primary flex items-center gap-2">
                    <Plus size={18} /> Create Exam
                </button>
            </div>

            {loading ? (
                <div className="text-center p-8 text-slate-500">Loading...</div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {exams.map((exam, idx) => (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            key={exam.id}
                            className="card flex flex-col justify-between"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className="font-bold text-slate-800 text-xl">{exam.name}</h3>
                                    <p className="text-slate-500 font-medium text-sm mt-1">Scheduled: {exam.date}</p>
                                </div>
                                <button onClick={() => handleDelete(exam.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100 mt-auto">
                                <button
                                    onClick={() => openGenerateModal(exam.id)}
                                    className="flex-1 btn-secondary flex items-center justify-center gap-2 py-2.5"
                                >
                                    <Settings size={18} className="text-primary-600" />
                                    Generate Plan
                                </button>
                                <button
                                    onClick={() => navigate(`/admin/seating/${exam.id}`)}
                                    className="flex-1 btn-primary flex items-center justify-center gap-2 py-2.5"
                                >
                                    <Grid size={18} /> /* Will fix lucide import later */
                                    View Matrix
                                </button>
                            </div>
                        </motion.div>
                    ))}

                    {exams.length === 0 && (
                        <div className="col-span-full py-12 text-center text-slate-500 border-2 border-dashed border-slate-200 rounded-xl">
                            No exams created yet.
                        </div>
                    )}
                </div>
            )}

            {/* Create Exam Modal */}
            {isAddOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-xl shadow-xl w-full max-w-md">
                        <div className="p-6 border-b border-slate-100 flex justify-between">
                            <h2 className="text-xl font-bold">New Exam Profile</h2>
                            <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-600">×</button>
                        </div>
                        <form onSubmit={handleAdd} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Exam Name</label>
                                <input type="text" required className="input-field" placeholder="e.g. Mid Semester CS 2026" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                                <input type="date" required className="input-field" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={() => setIsAddOpen(false)} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary">Save Exam</button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Generate Seating Modal */}
            {isGenerateOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-xl shadow-xl w-full max-w-md">
                        <div className="p-6 border-b border-slate-100 flex justify-between">
                            <h2 className="text-xl font-bold">AI Seating Generation</h2>
                            <button onClick={() => setIsGenerateOpen(false)} className="text-slate-400 hover:text-slate-600">×</button>
                        </div>
                        <form onSubmit={handleGenerate} className="p-6 space-y-5">
                            <div className="bg-blue-50 text-blue-800 p-4 rounded-lg text-sm mb-4 border border-blue-100">
                                This will algorithmically assign seats to prevent adjacent same-department conflicts.
                                Previous seating for this hall/exam will be overwritten.
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Select Hall to Fill</label>
                                <select required className="input-field bg-white" value={genData.hallId} onChange={e => setGenData({ ...genData, hallId: parseInt(e.target.value) })}>
                                    <option value="">Select Target Hall...</option>
                                    {halls.map(h => <option key={h.id} value={h.id}>{h.name} (Cap: {h.capacity})</option>)}
                                </select>
                            </div>

                            {uniqueDepartments.length > 0 && (
                                <div className="space-y-3 pt-2">
                                    <h3 className="text-sm font-semibold text-slate-800 border-b border-slate-100 pb-2">Department Subjects Map (Optional)</h3>
                                    <div className="max-h-48 overflow-y-auto pr-2 custom-scrollbar space-y-2">
                                        {uniqueDepartments.map(dept => (
                                            <div key={dept.id} className="flex flex-col sm:flex-row sm:items-center gap-2">
                                                <label className="text-xs font-medium text-slate-600 sm:w-1/3 truncate" title={dept.name}>{dept.name}</label>
                                                <input
                                                    type="text"
                                                    placeholder="e.g. Data Structures"
                                                    className="input-field py-1.5 text-sm sm:w-2/3"
                                                    value={genData.departmentSubjects[dept.id] || ''}
                                                    onChange={e => setGenData({ ...genData, departmentSubjects: { ...genData.departmentSubjects, [dept.id]: e.target.value } })}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-xs text-slate-500">Leaving a subject blank will mark it as 'General' subject for that department.</p>
                                </div>
                            )}

                            <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                                <Users size={20} className="text-slate-400" />
                                <div>
                                    <p className="text-sm font-medium text-slate-800">Assigning {students.length} Total Students</p>
                                    <p className="text-xs text-slate-500">(In production, you'd filter this list)</p>
                                </div>
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={() => setIsGenerateOpen(false)} className="btn-secondary" disabled={generating}>Cancel</button>
                                <button type="submit" className="btn-primary flex items-center gap-2" disabled={generating || !genData.hallId}>
                                    {generating ? "Processing..." : <><Settings className="animate-spin-slow" size={18} /> Execute Algorithm</>}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
