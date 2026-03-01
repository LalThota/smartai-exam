import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/auth/Login';
import AdminDashboard from './pages/admin/AdminDashboard';
import Departments from './pages/admin/Departments';
import Students from './pages/admin/Students';
import Halls from './pages/admin/Halls';
import Exams from './pages/admin/Exams';
import SeatingVisualizer from './pages/admin/SeatingVisualizer';
import StaffPublicView from './pages/StaffPublicView';

// Temporary placeholders until pages are built
const Placeholder = ({ title }) => <div className="p-8 text-2xl font-semibold text-slate-700">{title} Component Placeholder</div>;

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/staff" replace />} />
            <Route path="/staff" element={<StaffPublicView />} />
            <Route path="/login" element={<Login />} />

            {/* Protected Admin Routes */}
            <Route path="/admin" element={<DashboardLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="departments" element={<Departments />} />
                <Route path="students" element={<Students />} />
                <Route path="halls" element={<Halls />} />
                <Route path="exams" element={<Exams />} />
                <Route path="seating/:examId/hall/:hallId" element={<SeatingVisualizer />} />
            </Route>

            <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
    );
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
