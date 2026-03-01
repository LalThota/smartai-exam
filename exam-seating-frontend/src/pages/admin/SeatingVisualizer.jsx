import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Download, ArrowLeft, Maximize, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function SeatingVisualizer() {
    const { examId, hallId } = useParams();
    const navigate = useNavigate();

    const [seatings, setSeatings] = useState([]);
    const [hallOptions, setHallOptions] = useState([]);
    const [selectedHall, setSelectedHall] = useState(parseInt(hallId) || '');
    const [exam, setExam] = useState(null);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                // Try to fetch exam details, hall list, and specific seating matrix concurrently
                const [exRes, hdRes, stRes] = await Promise.all([
                    api.get('/exams'),
                    api.get('/halls'),
                    selectedHall ? api.get(`/seating/${examId}/hall/${selectedHall}`) : Promise.resolve({ data: [] })
                ]);
                const curExam = exRes.data.find(e => e.id === parseInt(examId));
                setExam(curExam);
                setHallOptions(hdRes.data);
                setSeatings(stRes.data);
            } catch (error) {
                toast.error("Failed to load layout data");
            } finally {
                setLoading(false);
            }
        };
        loadInitialData();
    }, [examId, selectedHall]);

    const handleDownloadPdf = async () => {
        setDownloading(true);
        try {
            // Because our backend expects a full PDF generation for all halls in the exam:
            const response = await api.get(`/seating/export/pdf/${examId}`, {
                responseType: 'blob'
            });

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${exam?.name || 'Seating'}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            toast.success("PDF Downloaded successfully");
        } catch (error) {
            toast.error("Failed to generate PDF");
        } finally {
            setDownloading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading Matrix...</div>;

    // Build the grid if a hall is selected
    const activeHallConfig = hallOptions.find(h => h.id === selectedHall);
    let matrix = [];
    if (activeHallConfig) {
        matrix = Array(activeHallConfig.rowsCount).fill(null).map(() => Array(activeHallConfig.columnsCount).fill(null));
        seatings.forEach(s => {
            // s.rowNo and s.columnNo are 1-indexed
            matrix[s.rowNo - 1][s.columnNo - 1] = s;
        });
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/admin/exams')} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Seating Visualizer</h1>
                        <p className="text-slate-500 font-medium">{exam?.name || 'Loading Exam...'} | Date: {exam?.date}</p>
                    </div>
                </div>

                <div className="flex gap-3 items-center">
                    <select
                        className="input-field bg-white py-2"
                        value={selectedHall}
                        onChange={(e) => setSelectedHall(parseInt(e.target.value))}
                    >
                        <option value="">Select Hall to View...</option>
                        {hallOptions.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                    </select>

                    <button
                        onClick={handleDownloadPdf}
                        disabled={downloading}
                        className="btn-primary flex items-center gap-2"
                    >
                        <Download size={18} /> {downloading ? 'Exporting...' : 'Export PDF'}
                    </button>
                </div>
            </div>

            {!activeHallConfig ? (
                <div className="card text-center p-12 text-slate-500">
                    <Maximize size={48} className="mx-auto mb-4 text-slate-300" />
                    <p>Select a hall from the dropdown above to view the grid.</p>
                </div>
            ) : (
                <div className="card bg-slate-100 overflow-x-auto p-8 relative">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex gap-4 items-center">
                            <span className="font-bold text-slate-700">Legend:</span>
                            <div className="flex flex-wrap gap-3">
                                {/* Deduplicate departments actively showing */}
                                {Array.from(new Set(seatings.map(s => JSON.stringify({ id: s.student.department.id, name: s.student.department.name, color: s.student.department.colorCode })))).map(d => JSON.parse(d)).map(dept => (
                                    <div key={dept.id} className="flex items-center gap-1.5 text-sm font-medium">
                                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: dept.color }}></div>
                                        {dept.name}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="bg-white px-3 py-1.5 rounded-lg shadow-sm font-medium text-sm text-slate-600 flex items-center gap-2">
                            <CheckCircle2 size={16} className="text-emerald-500" /> Matrix Loaded
                        </div>
                    </div>

                    <div className="min-w-max mx-auto border-4 border-slate-300 rounded-xl p-4 bg-white shadow-xl">
                        <div className="text-center font-bold text-slate-400 tracking-[0.5em] mb-4 uppercase text-sm border-b-2 border-slate-100 pb-2">Invigilator Platform</div>
                        <div className="flex flex-col gap-3">
                            {matrix.map((rowArr, rowIndex) => (
                                <div key={rowIndex} className="flex gap-3 justify-center">
                                    {rowArr.map((seat, colIndex) => (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: (rowIndex * 0.05) + (colIndex * 0.01) }}
                                            key={`${rowIndex}-${colIndex}`}
                                            className={`
                                                w-24 h-24 rounded-xl flex flex-col items-center justify-center p-2 text-center shadow-sm relative group
                                                ${seat ? 'border-2 cursor-pointer' : 'bg-slate-50 border border-dashed border-slate-200'}
                                            `}
                                            style={{
                                                borderColor: seat ? seat.student.department.colorCode : 'transparent',
                                                backgroundColor: seat ? `${seat.student.department.colorCode}15` : ''
                                            }}
                                        >
                                            {seat ? (
                                                <>
                                                    <span className="text-[10px] font-bold text-slate-400 absolute top-1 left-2">R{rowIndex + 1}C{colIndex + 1}</span>
                                                    <span className="font-bold text-slate-800 text-sm mt-2">{seat.student.regNo}</span>
                                                    <span
                                                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-full mt-1 text-white"
                                                        style={{ backgroundColor: seat.student.department.colorCode }}
                                                    >
                                                        {seat.student.department.name}
                                                    </span>

                                                    {/* Tooltip on hover */}
                                                    <div className="absolute hidden group-hover:block bottom-full mb-2 w-max max-w-[200px] bg-slate-800 text-white text-xs rounded py-1 px-2 z-10 shadow-lg">
                                                        {seat.student.name}
                                                    </div>
                                                </>
                                            ) : (
                                                <span className="text-slate-300 text-xs font-medium">Empty</span>
                                            )}
                                        </motion.div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
