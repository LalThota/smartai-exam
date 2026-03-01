import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Download, Calendar, Users, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function StaffPublicView() {
    const [exams, setExams] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(null); // Track which exam ID is downloading

    useEffect(() => {
        const fetchExams = async () => {
            try {
                const res = await api.get('/exams'); // Assuming exams endpoint is public or allowed
                setExams(res.data);
            } catch (error) {
                toast.error("Failed to load available exams");
            } finally {
                setLoading(false);
            }
        };
        fetchExams();
    }, []);

    const handleDownload = async (exam) => {
        setDownloading(exam.id);
        try {
            const response = await api.get(`/seating/export/pdf/${exam.id}`, {
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${exam.name}_Seating_Plan.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            toast.success("PDF Downloaded successfully");
        } catch (error) {
            toast.error("Failed to download PDF. Plan might not be generated yet.");
        } finally {
            setDownloading(null);
        }
    };

    const filteredExams = exams.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <header className="bg-white border-b border-slate-200 py-4 px-6 md:px-12 flex justify-between items-center shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-md">
                        <span className="text-white font-bold text-xl">S</span>
                    </div>
                    <div>
                        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500 leading-tight">SmartExam AI</h1>
                        <p className="text-xs text-slate-500 font-medium">Staff Portal</p>
                    </div>
                </div>
                <a href="/login" className="text-sm font-medium text-primary-600 hover:text-primary-700">Admin Login &rarr;</a>
            </header>

            <main className="flex-1 max-w-5xl w-full mx-auto p-6 py-12">
                <div className="text-center mb-10">
                    <h2 className="text-3xl font-bold text-slate-800 mb-3">Download Seating Arrangements</h2>
                    <p className="text-slate-500 max-w-xl mx-auto">
                        Search for an upcoming examination to download the PDF seating chart for invigilation and display boards.
                    </p>
                </div>

                <div className="relative max-w-xl mx-auto mb-12">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Search exam name (e.g. Midsem 2026)..."
                        className="w-full pl-11 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all text-slate-700"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className="text-center py-12 text-slate-500">Loading exams...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {filteredExams.map((exam, idx) => (
                            <motion.div
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                key={exam.id}
                                className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:shadow-lg hover:border-primary-200 transition-all group"
                            >
                                <div className="mb-6">
                                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-primary-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                        <FileText size={24} />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-800 mb-2">{exam.name}</h3>
                                    <div className="flex items-center gap-2 text-sm text-slate-500 font-medium">
                                        <Calendar size={16} className="text-slate-400" />
                                        {exam.date}
                                    </div>
                                </div>

                                <button
                                    onClick={() => handleDownload(exam)}
                                    disabled={downloading === exam.id}
                                    className="w-full py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-medium transition-colors
                                        bg-slate-50 text-slate-700 hover:bg-primary-50 hover:text-primary-700 border border-slate-100 group-hover:border-primary-100
                                    "
                                >
                                    {downloading === exam.id ? (
                                        <span className="flex items-center gap-2"><span className="animate-pulse">Generating PDF...</span></span>
                                    ) : (
                                        <><Download size={18} /> Download Seating PDF</>
                                    )}
                                </button>
                            </motion.div>
                        ))}

                        {filteredExams.length === 0 && (
                            <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-slate-200">
                                <Search className="mx-auto h-12 w-12 text-slate-300 mb-3" />
                                <h3 className="text-lg font-bold text-slate-700">No exams found</h3>
                                <p className="text-slate-500">Try adjusting your search criteria.</p>
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
