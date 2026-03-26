import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiEdit2, FiTrash2, FiPlus, FiChevronLeft, FiChevronRight, FiClock, FiCheckCircle, FiLoader } from 'react-icons/fi';

const Tasks = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [currentTask, setCurrentTask] = useState({ title: '', description: '', status: 'TODO' });
    const [isEditing, setIsEditing] = useState(false);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
    const { user } = useAuth();

    const fetchTasks = async (pageNum = page) => {
        try {
            setLoading(true);
            const res = await api.get(`/tasks?page=${pageNum}&limit=10`);
            setTasks(res.data.data.tasks);
            setPagination(res.data.data.pagination);
        } catch (error) {
            toast.error('Failed to load tasks');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks(page);
    }, [page]);

    const handleOpenModal = (task = null) => {
        if (task) {
            setCurrentTask(task);
            setIsEditing(true);
        } else {
            setCurrentTask({ title: '', description: '', status: 'TODO' });
            setIsEditing(false);
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setCurrentTask({ title: '', description: '', status: 'TODO' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await api.put(`/tasks/${currentTask.id}`, {
                    title: currentTask.title,
                    description: currentTask.description,
                    status: currentTask.status
                });
                toast.success('Task updated successfully');
            } else {
                await api.post('/tasks', currentTask);
                toast.success('Task created successfully');
                setPage(1); // Go to first page to see new task
            }
            fetchTasks(isEditing ? page : 1);
            handleCloseModal();
        } catch (error) {
            const message = error.response?.data?.message || 'Operation failed';
            toast.error(message);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task? This action cannot be undone.")) return;

        try {
            await api.delete(`/tasks/${id}`);
            toast.success('Task deleted successfully');
            // If last item on current page, go back one page
            if (tasks.length === 1 && page > 1) {
                setPage(page - 1);
            } else {
                fetchTasks();
            }
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to delete task';
            toast.error(message);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'TODO': return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-slate-500/10 text-slate-400 border border-slate-500/20">
                    <FiClock /> TODO
                </span>
            );
            case 'IN_PROGRESS': return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <FiLoader className="animate-spin-slow" /> IN PROGRESS
                </span>
            );
            case 'DONE': return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <FiCheckCircle /> DONE
                </span>
            );
            default: return null;
        }
    }

    if (loading && tasks.length === 0) return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <FiLoader className="text-4xl text-indigo-500 animate-spin" />
                <p className="text-slate-400 font-medium tracking-wide">Initializing workspace...</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-900 text-slate-300 p-4 sm:p-8">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-medium text-slate-400 hover:text-indigo-400 transition-colors mb-2">
                            <FiChevronLeft /> Back to Dashboard
                        </Link>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">Tasks Console</h1>
                    </div>

                    <button
                        onClick={() => handleOpenModal()}
                        className="group relative flex items-center justify-center gap-2 bg-indigo-600 text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 overflow-hidden"
                    >
                        <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:translate-x-full transition-transform duration-500 ease-in-out -translate-x-full"></div>
                        <FiPlus className="text-lg" /> New Task
                    </button>
                </div>

                {tasks.length === 0 && !loading ? (
                    <div className="text-center p-16 bg-slate-800/50 rounded-3xl border border-slate-700/50 shadow-inner">
                        <div className="w-20 h-20 bg-slate-800 rounded-full mx-auto mb-6 flex items-center justify-center shadow-lg shadow-black/20">
                            <FiCheckCircle className="text-3xl text-slate-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2 tracking-tight">No tasks found</h3>
                        <p className="text-slate-400 max-w-sm mx-auto">Your workspace is empty. Create a task to start tracking your progress.</p>
                    </div>
                ) : (
                    <>
                        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
                            {tasks.map(task => (
                                <div key={task.id} className="group bg-slate-800/80 p-6 rounded-2xl shadow-lg border border-slate-700/50 hover:bg-slate-800 hover:border-indigo-500/30 transition-all duration-300 flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-start mb-5 gap-3">
                                            <h3 className="text-lg font-bold text-white leading-tight break-words">{task.title}</h3>
                                            <div className="flex-shrink-0">
                                                {getStatusBadge(task.status)}
                                            </div>
                                        </div>
                                        <p className="text-slate-400 text-sm mb-6 leading-relaxed line-clamp-3 min-h-[4.5rem]">
                                            {task.description || 'No detailed description provided.'}
                                        </p>
                                    </div>
                                    <div className="pt-5 border-t border-slate-700/50 flex justify-between items-end gap-4 mt-auto">
                                        <div className="flex flex-col gap-1">
                                            {user?.role === 'ADMIN' && (
                                                <span className="text-[10px] font-bold tracking-wider text-indigo-400 uppercase bg-indigo-500/10 px-2 py-0.5 rounded w-fit">
                                                    User ID: {task.userId.substring(0, 8)}...
                                                </span>
                                            )}
                                            <span className="text-xs text-slate-500 font-medium">
                                                Created: {new Date(task.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div className="flex gap-1">
                                            {(user.id === task.userId || user.role === 'ADMIN') && (
                                                <button
                                                    onClick={() => handleOpenModal(task)}
                                                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all"
                                                    title="Edit Task"
                                                >
                                                    <FiEdit2 size={18} />
                                                </button>
                                            )}
                                            {user.role === 'ADMIN' && (
                                                <button
                                                    onClick={() => handleDelete(task.id)}
                                                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all ml-1"
                                                    title="Delete Task (Admin)"
                                                >
                                                    <FiTrash2 size={18} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination Controls */}
                        {pagination.totalPages > 1 && (
                            <div className="mt-10 flex items-center justify-center gap-4">
                                <button
                                    onClick={() => setPage(page - 1)}
                                    disabled={page <= 1 || loading}
                                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-slate-800 border border-slate-700/50 text-slate-300 hover:bg-slate-700 hover:border-slate-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-slate-800"
                                >
                                    <FiChevronLeft size={16} /> Previous
                                </button>

                                <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-xl border border-slate-700/30">
                                    <span className="text-sm text-slate-400">Page</span>
                                    <span className="text-sm font-bold text-white">{pagination.page}</span>
                                    <span className="text-sm text-slate-400">of</span>
                                    <span className="text-sm font-bold text-white">{pagination.totalPages}</span>
                                    <span className="text-xs text-slate-500 ml-1">({pagination.total} tasks)</span>
                                </div>

                                <button
                                    onClick={() => setPage(page + 1)}
                                    disabled={page >= pagination.totalPages || loading}
                                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-slate-800 border border-slate-700/50 text-slate-300 hover:bg-slate-700 hover:border-slate-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-slate-800"
                                >
                                    Next <FiChevronRight size={16} />
                                </button>
                            </div>
                        )}
                    </>
                )}

                {/* Modal Overlay */}
                {showModal && (
                    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
                        <div className="bg-slate-800 rounded-3xl shadow-2xl border border-slate-700/50 w-full max-w-lg overflow-hidden transform transition-all">
                            <div className="px-8 py-6 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/50">
                                <h3 className="text-2xl font-bold text-white tracking-tight">
                                    {isEditing ? 'Edit Task Status' : 'Create New Task'}
                                </h3>
                            </div>
                            <form onSubmit={handleSubmit} className="p-8">
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2">Task Title</label>
                                        <input
                                            type="text"
                                            required
                                            value={currentTask.title}
                                            onChange={(e) => setCurrentTask({ ...currentTask, title: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
                                            placeholder="What needs to be done?"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2">Detailed Description</label>
                                        <textarea
                                            rows="4"
                                            value={currentTask.description}
                                            onChange={(e) => setCurrentTask({ ...currentTask, description: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all resize-none"
                                            placeholder="Add contexts or constraints (Optional)"
                                        ></textarea>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-300 mb-2">Current Status</label>
                                        <select
                                            value={currentTask.status}
                                            onChange={(e) => setCurrentTask({ ...currentTask, status: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all appearance-none cursor-pointer"
                                        >
                                            <option value="TODO">TODO - Not started</option>
                                            <option value="IN_PROGRESS">IN PROGRESS - Working on it</option>
                                            <option value="DONE">DONE - Completed</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="mt-10 flex flex-col-reverse sm:flex-row justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        className="w-full sm:w-auto px-6 py-3 font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="w-full sm:w-auto relative group overflow-hidden bg-indigo-600 font-semibold text-white px-8 py-3 rounded-xl hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-600/20 text-center"
                                    >
                                        <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:translate-x-full transition-transform duration-500 ease-in-out -translate-x-full"></div>
                                        {isEditing ? 'Save Changes' : 'Publish Task'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Tasks;
