import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import {
    LayoutDashboard,
    Users,
    BookOpen,
    Grid,
    Calendar,
    LogOut,
    Menu,
    X,
    User
} from 'lucide-react';

const SidebarItem = ({ to, icon: Icon, label, currentPath }) => {
    const isActive = currentPath === to || (to !== '/admin' && currentPath.startsWith(to));
    return (
        <Link
            to={to}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-1 transition-all duration-200 ${isActive
                    ? 'bg-primary-600 text-white shadow-md shadow-primary-500/30'
                    : 'text-slate-600 hover:bg-primary-50 hover:text-primary-700'
                }`}
        >
            <Icon size={20} className={isActive ? 'text-white' : 'text-slate-500'} />
            <span className="font-medium">{label}</span>
        </Link>
    );
};

export default function DashboardLayout() {
    const { user, logout } = useContext(AuthContext);
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    const navigation = [
        { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
        { name: 'Departments', href: '/admin/departments', icon: BookOpen },
        { name: 'Students', href: '/admin/students', icon: Users },
        { name: 'Halls', href: '/admin/halls', icon: Grid },
        { name: 'Exams & Seating', href: '/admin/exams', icon: Calendar },
    ];

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Mobile Sidebar Overlay */}
            {mobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
                fixed lg:sticky top-0 h-screen w-72 bg-white border-r border-slate-200 shadow-sm
                transform transition-transform duration-300 ease-in-out z-50 flex flex-col
                ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}>
                <div className="p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/30">
                            <span className="text-white font-bold text-xl">S</span>
                        </div>
                        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-primary-500">
                            SmartExam AI
                        </h1>
                    </div>
                    <button className="lg:hidden text-slate-500 hover:text-slate-700" onClick={() => setMobileMenuOpen(false)}>
                        <X size={24} />
                    </button>
                </div>

                <nav className="flex-1 px-4 py-4 overflow-y-auto">
                    {navigation.map((item) => (
                        <SidebarItem
                            key={item.name}
                            to={item.href}
                            icon={item.icon}
                            label={item.name}
                            currentPath={location.pathname}
                        />
                    ))}
                </nav>

                <div className="p-4 border-t border-slate-100">
                    <div className="flex items-center gap-3 mb-4 px-2">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-primary-600">
                            <User size={20} />
                        </div>
                        <div>
                            <p className="font-semibold text-slate-800 text-sm">{user.name}</p>
                            <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors font-medium"
                    >
                        <LogOut size={20} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-h-screen max-w-full overflow-hidden">
                {/* Mobile Topbar */}
                <header className="bg-white border-b border-slate-200 py-3 px-4 flex items-center justify-between lg:hidden sticky top-0 z-30">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
                            <span className="text-white font-bold">S</span>
                        </div>
                        <h1 className="font-bold text-slate-800">SmartExam AI</h1>
                    </div>
                    <button
                        onClick={() => setMobileMenuOpen(true)}
                        className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                    >
                        <Menu size={24} />
                    </button>
                </header>

                <div className="p-6 md:p-8 flex-1 overflow-x-hidden">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
