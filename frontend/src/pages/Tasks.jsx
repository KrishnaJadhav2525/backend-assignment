import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';

const Tasks = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [currentTask, setCurrentTask] = useState({ title: '', description: '', status: 'TODO' });
    const [isEditing, setIsEditing] = useState(false);
    const { user } = useAuth();

    const fetchTasks = async () => {
        try {
            const res = await api.get('/tasks');
            setTasks(res.data.data.tasks);
        } catch (error) {
            toast.error('Failed to load tasks');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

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
            }
            fetchTasks();
            handleCloseModal();
        } catch (error) {
            const message = error.response?.data?.message || 'Operation failed';
            toast.error(message);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this task?")) return;

        try {
            await api.delete(`/tasks/${id}`);
            toast.success('Task deleted successfully');
            fetchTasks();
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to delete task';
            toast.error(message);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'TODO': return <span className="px-2 py-1 text-xs font-semibold rounded bg-gray-200 text-gray-800">TODO</span>;
            case 'IN_PROGRESS': return <span className="px-2 py-1 text-xs font-semibold rounded bg-blue-200 text-blue-800">IN PROGRESS</span>;
            case 'DONE': return <span className="px-2 py-1 text-xs font-semibold rounded bg-green-200 text-green-800">DONE</span>;
            default: return null;
        }
    }

    if (loading) return <div className="p-8 text-center text-gray-500">Loading tasks...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Tasks Management</h1>
                    <button
                        onClick={() => handleOpenModal()}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow transition"
                    >
                        <FiPlus /> New Task
                    </button>
                </div>

                {tasks.length === 0 ? (
                    <div className="text-center p-12 bg-white rounded-lg shadow border border-gray-100">
                        <h3 className="text-xl text-gray-600 mb-2">No tasks found</h3>
                        <p className="text-gray-400">Create a task to get started.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tasks.map(task => (
                            <div key={task.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="text-xl font-bold text-gray-800 truncate pr-4">{task.title}</h3>
                                        {getStatusBadge(task.status)}
                                    </div>
                                    <p className="text-gray-600 mb-4 line-clamp-3 min-h-[4.5rem]">{task.description || 'No description provided.'}</p>
                                </div>
                                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                                    <span className="text-xs text-gray-400">
                                        {user?.role === 'ADMIN' ? `User: ${task.user?.name || task.userId}` : new Date(task.createdAt).toLocaleDateString()}
                                    </span>
                                    <div className="flex gap-2">
                                        {(user.id === task.userId || user.role === 'ADMIN') && (
                                            <button
                                                onClick={() => handleOpenModal(task)}
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                                                title="Edit Task"
                                            >
                                                <FiEdit2 size={18} />
                                            </button>
                                        )}
                                        {user.role === 'ADMIN' && (
                                            <button
                                                onClick={() => handleDelete(task.id)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded transition"
                                                title="Delete Task"
                                            >
                                                <FiTrash2 size={18} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                                <h3 className="text-xl font-bold text-gray-800">{isEditing ? 'Edit Task' : 'Create Task'}</h3>
                                <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600 text-2xl font-bold">&times;</button>
                            </div>
                            <form onSubmit={handleSubmit} className="p-6">
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                    <input
                                        type="text"
                                        required
                                        value={currentTask.title}
                                        onChange={(e) => setCurrentTask({ ...currentTask, title: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Enter task title"
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                    <textarea
                                        rows="3"
                                        value={currentTask.description}
                                        onChange={(e) => setCurrentTask({ ...currentTask, description: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Optional description"
                                    ></textarea>
                                </div>
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                    <select
                                        value={currentTask.status}
                                        onChange={(e) => setCurrentTask({ ...currentTask, status: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="TODO">TODO</option>
                                        <option value="IN_PROGRESS">IN_PROGRESS</option>
                                        <option value="DONE">DONE</option>
                                    </select>
                                </div>
                                <div className="flex justify-end gap-3">
                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded transition"
                                    >
                                        {isEditing ? 'Save Changes' : 'Create Task'}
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
