import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { FiLogOut, FiCheckSquare, FiUser, FiActivity } from 'react-icons/fi';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-300 flex flex-col">
            <nav className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-indigo-500/20 text-indigo-400 rounded-xl flex items-center justify-center border border-indigo-500/30">
                                <FiActivity className="text-xl" />
                            </div>
                            <h1 className="text-xl font-bold text-white tracking-tight">Backend Project UI</h1>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700/50 transition-colors border border-transparent hover:border-slate-600/50"
                        >
                            Logout <FiLogOut />
                        </button>
                    </div>
                </div>
            </nav>

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="mb-10 text-center animate-fade-in-up">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-sm font-medium mb-6">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                        </span>
                        System Online
                    </div>
                    <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-4 tracking-tight">
                        Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">{user?.name}</span>
                    </h2>
                    <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                        Welcome to your dashboard. This interface demonstrates the core API features including JWT authentication, Role-Based Access Control, and complete CRUD functionality.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                    {/* User Profile Card */}
                    <div className="bg-slate-800/80 rounded-3xl p-8 border border-slate-700/50 shadow-xl hover:bg-slate-800 transition-colors">
                        <div className="w-14 h-14 bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl flex items-center justify-center border border-slate-600/50 mb-6 shadow-md">
                            <FiUser className="text-2xl text-slate-300" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-6">Your Profile</h3>
                        <div className="space-y-4">
                            <div className="flex flex-col bg-slate-900/50 p-4 rounded-xl border border-slate-700/30">
                                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Email</span>
                                <span className="text-slate-200">{user?.email}</span>
                            </div>
                            <div className="flex flex-col bg-slate-900/50 p-4 rounded-xl border border-slate-700/30">
                                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Access Role</span>
                                <span className="text-slate-200">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${user?.role === 'ADMIN'
                                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                                        }`}>
                                        {user?.role}
                                    </span>
                                </span>
                            </div>
                            <div className="flex flex-col bg-slate-900/50 p-4 rounded-xl border border-slate-700/30">
                                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">User ID</span>
                                <span className="font-mono text-xs text-slate-400 break-all">{user?.id}</span>
                            </div>
                        </div>
                    </div>

                    {/* Features Card */}
                    <div className="bg-slate-800/80 rounded-3xl p-8 border border-slate-700/50 shadow-xl hover:bg-slate-800 transition-colors flex flex-col h-full">
                        <div className="flex-1">
                            <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center border border-indigo-400/20 mb-6 shadow-lg shadow-indigo-500/20">
                                <FiCheckSquare className="text-2xl text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-4">Task Management</h3>
                            <p className="text-slate-400 mb-8 leading-relaxed">
                                Access the main application area to test the full CRUD capabilities of the API.
                                {user?.role === 'ADMIN'
                                    ? " As an Admin, you have global view and delete privileges."
                                    : " As a User, you can manage your personal tasks securely."}
                            </p>
                        </div>

                        <Link
                            to="/tasks"
                            className="group relative flex items-center justify-center gap-2 w-full bg-indigo-600 text-white font-semibold py-4 px-6 rounded-xl hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 overflow-hidden"
                        >
                            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:translate-x-full transition-transform duration-500 ease-in-out -translate-x-full"></div>
                            <span>Access Tasks Console</span>
                            <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
