import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
// Removed invalid imports from react-router-dom
import { Bar as BarChart, Doughnut as DoughnutChart } from 'react-chartjs-2';
import { Users, BookOpen, Grid, Calendar } from 'lucide-react';
import api from '../../services/api';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

const StatCard = ({ title, value, icon: Icon, color, delay }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.4 }}
        className="card flex items-center p-6"
    >
        <div className={`p-4 rounded-xl mr-4 ${color}`}>
            <Icon size={24} className="text-white" />
        </div>
        <div>
            <p className="text-slate-500 text-sm font-medium">{title}</p>
            <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
        </div>
    </motion.div>
);

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalDepartments: 0,
        totalHalls: 0,
        totalExams: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/admin/stats');
                setStats(response.data);
                // Temporarily mock some chart data to avoid extra DB calls for this demo
            } catch (error) {
                console.error("Failed to fetch stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    // Mock ডাটা for visual appeal of the dashboard
    const barData = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [
            {
                label: 'Exams Conducted',
                data: [4, 6, 2, 8, 5, 12],
                backgroundColor: 'rgba(59, 130, 246, 0.8)',
                borderRadius: 4,
            },
        ],
    };

    const doughnutData = {
        labels: ['CSE', 'ECE', 'MECH', 'CIVIL', 'IT'],
        datasets: [
            {
                data: [300, 250, 150, 100, 200],
                backgroundColor: [
                    '#3b82f6',
                    '#10b981',
                    '#f59e0b',
                    '#ef4444',
                    '#8b5cf6'
                ],
                borderWidth: 0,
            },
        ],
    };

    const barOptions = {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
            y: { grid: { borderDash: [4, 4], color: '#e2e8f0' } },
            x: { grid: { display: false } }
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading dashboard...</div>;

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
                <p className="text-slate-500 mt-1">Overview of your seating arrangement system</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="Total Students"
                    value={stats.totalStudents}
                    icon={Users}
                    color="bg-blue-500 shadow-lg shadow-blue-500/30"
                    delay={0.1}
                />
                <StatCard
                    title="Departments"
                    value={stats.totalDepartments}
                    icon={BookOpen}
                    color="bg-emerald-500 shadow-lg shadow-emerald-500/30"
                    delay={0.2}
                />
                <StatCard
                    title="Exam Halls"
                    value={stats.totalHalls}
                    icon={Grid}
                    color="bg-amber-500 shadow-lg shadow-amber-500/30"
                    delay={0.3}
                />
                <StatCard
                    title="Exams Created"
                    value={stats.totalExams}
                    icon={Calendar}
                    color="bg-purple-500 shadow-lg shadow-purple-500/30"
                    delay={0.4}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.4 }}
                    className="card lg:col-span-2"
                >
                    <h3 className="font-bold text-slate-800 mb-6">Exams Overview (Last 6 Months)</h3>
                    <div className="h-72">
                        <BarChart options={barOptions} data={barData} />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.4 }}
                    className="card"
                >
                    <h3 className="font-bold text-slate-800 mb-6">Student Distribution</h3>
                    <div className="h-64 flex items-center justify-center">
                        <DoughnutChart data={doughnutData} options={{ maintainAspectRatio: false }} />
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
