import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
                    <button
                        onClick={handleLogout}
                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition"
                    >
                        Logout
                    </button>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-6">
                    <h2 className="text-xl font-semibold text-blue-800 mb-2">Welcome back, {user?.name}!</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
                        <p><span className="font-semibold text-gray-900">Email:</span> {user?.email}</p>
                        <p><span className="font-semibold text-gray-900">Role:</span> {user?.role}</p>
                        <p><span className="font-semibold text-gray-900">User ID:</span> {user?.id}</p>
                        <p><span className="font-semibold text-gray-900">Member Since:</span> {new Date(user?.createdAt).toLocaleDateString()}</p>
                    </div>
                </div>

                <div className="mt-8">
                    <h2 className="text-2xl font-bold mb-4 text-gray-800">Quick Actions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Link to="/tasks" className="block p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-50 transition">
                            <h5 className="mb-2 text-2xl font-bold tracking-tight text-gray-900">Manage Tasks</h5>
                            <p className="font-normal text-gray-700">View, create, edit, or delete your tasks here.</p>
                        </Link>
                        {user?.role === 'ADMIN' && (
                            <div className="block p-6 bg-purple-50 border border-purple-200 rounded-lg shadow">
                                <h5 className="mb-2 text-2xl font-bold tracking-tight text-purple-900">Admin Area</h5>
                                <p className="font-normal text-purple-700">You have admin privileges. You can view and manage all tasks in the system.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
