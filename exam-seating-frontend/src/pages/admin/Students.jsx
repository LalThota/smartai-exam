import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Upload, FileUp, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Swal from 'sweetalert2';

export default function Students() {
    const [students, setStudents] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Modals
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isUploadOpen, setIsUploadOpen] = useState(false);

    // Forms
    const [formData, setFormData] = useState({ regNo: '', name: '', departmentId: '' });
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    const fetchData = async () => {
        try {
            const [stdRes, deptRes] = await Promise.all([
                api.get('/students'),
                api.get('/departments')
            ]);
            setStudents(stdRes.data);
            setDepartments(deptRes.data);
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
            const dept = departments.find(d => d.id === parseInt(formData.departmentId));
            if (!dept) return toast.error("Select a valid department");

            await api.post('/students', {
                regNo: formData.regNo,
                name: formData.name,
                department: dept
            });
            toast.success("Student added");
            setIsAddOpen(false);
            setFormData({ regNo: '', name: '', departmentId: '' });
            fetchData();
        } catch (error) {
            toast.error("Failed to add student. RegNo might already exist.");
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return toast.error("Please select a file");

        const reader = new FileReader();
        reader.onload = async (event) => {
            const csvData = event.target.result;
            setUploading(true);
            try {
                const res = await api.post('/students/upload-csv', { csvData });
                toast.success(res.data.message);
                setIsUploadOpen(false);
                setFile(null);
                fetchData();
            } catch (error) {
                toast.error(error.response?.data?.message || "Upload failed");
            } finally {
                setUploading(false);
            }
        };
        reader.readAsText(file);
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "Delete this student?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/students/${id}`);
                toast.success("Student deleted");
                fetchData();
            } catch (error) {
                toast.error("Failed to delete");
            }
        }
    };

    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.regNo.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Students</h1>
                    <p className="text-slate-500">Manage student records for seat allocation</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={() => setIsUploadOpen(true)} className="btn-secondary flex items-center gap-2">
                        <Upload size={18} /> Bulk Upload
                    </button>
                    <button onClick={() => setIsAddOpen(true)} className="btn-primary flex items-center gap-2">
                        <Plus size={18} /> Add Student
                    </button>
                </div>
            </div>

            <div className="card p-0 overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search by Name or Reg No..."
                            className="input-field pl-10 bg-white"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-sm">
                                <th className="p-4 font-medium">Reg No</th>
                                <th className="p-4 font-medium">Name</th>
                                <th className="p-4 font-medium">Department</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="4" className="text-center p-8 text-slate-500">Loading...</td></tr>
                            ) : filteredStudents.length === 0 ? (
                                <tr><td colSpan="4" className="text-center p-8 text-slate-500">No students found.</td></tr>
                            ) : (
                                filteredStudents.map((student) => (
                                    <tr key={student.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                        <td className="p-4 font-medium text-slate-800">{student.regNo}</td>
                                        <td className="p-4 text-slate-600">{student.name}</td>
                                        <td className="p-4">
                                            <span
                                                className="px-2.5 py-1 rounded-full text-xs font-semibold text-white shadow-sm"
                                                style={{ backgroundColor: student.department.colorCode }}
                                            >
                                                {student.department.name}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button onClick={() => handleDelete(student.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded transition-colors">
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Modal */}
            {isAddOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-xl shadow-xl w-full max-w-md">
                        <div className="p-6 border-b border-slate-100 flex justify-between">
                            <h2 className="text-xl font-bold">Add Student</h2>
                            <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-600">×</button>
                        </div>
                        <form onSubmit={handleAdd} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Registration No</label>
                                <input required className="input-field" value={formData.regNo} onChange={e => setFormData({ ...formData, regNo: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                <input required className="input-field" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                                <select required className="input-field bg-white" value={formData.departmentId} onChange={e => setFormData({ ...formData, departmentId: e.target.value })}>
                                    <option value="">Select Department...</option>
                                    {departments.map(d => <option key={d.id} value={d.id}>{d.name} (ID: {d.id})</option>)}
                                </select>
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button type="button" onClick={() => setIsAddOpen(false)} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary">Save</button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Upload Modal */}
            {isUploadOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-xl shadow-xl w-full max-w-md">
                        <div className="p-6 border-b border-slate-100 flex justify-between">
                            <h2 className="text-xl font-bold">Bulk Upload Students</h2>
                            <button onClick={() => setIsUploadOpen(false)} className="text-slate-400 hover:text-slate-600">×</button>
                        </div>
                        <form onSubmit={handleUpload} className="p-6 space-y-6">
                            <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center bg-slate-50">
                                <FileUp className="mx-auto h-12 w-12 text-slate-400 mb-3" />
                                <input
                                    type="file"
                                    accept=".csv"
                                    onChange={(e) => setFile(e.target.files[0])}
                                    className="hidden"
                                    id="csv-upload"
                                />
                                <label htmlFor="csv-upload" className="cursor-pointer text-primary-600 font-medium hover:text-primary-700">
                                    {file ? file.name : "Click to select a CSV file"}
                                </label>
                                <p className="text-xs text-slate-500 mt-2">Format: RegNo, Name, Department_ID</p>
                            </div>

                            <div className="pt-2 flex justify-end gap-3">
                                <button type="button" onClick={() => setIsUploadOpen(false)} className="btn-secondary" disabled={uploading}>Cancel</button>
                                <button type="submit" className="btn-primary" disabled={!file || uploading}>
                                    {uploading ? "Uploading..." : "Upload CSV"}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
