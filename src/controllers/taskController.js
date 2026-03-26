import prisma from '../config/db.js';
import { formatResponse } from '../utils/responseFormatter.js';
import { z } from 'zod';

// Validation Schemas (exported for use with validate middleware)
export const createTaskSchema = z.object({
    title: z.string().min(1, 'Title is required').max(255),
    description: z.string().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
});

export const updateTaskSchema = z.object({
    title: z.string().min(1, 'Title is required').max(255).optional(),
    description: z.string().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
});

// @desc    Create new task
// @route   POST /api/v1/tasks
// @access  Private (USER, ADMIN)
export const createTask = async (req, res, next) => {
    try {
        const task = await prisma.task.create({
            data: {
                ...req.body,
                userId: req.user.id,
            },
        });

        res.status(201).json(formatResponse(true, 'Task created successfully', { task }));
    } catch (error) {
        next(error);
    }
};

// @desc    Get all tasks (paginated)
// @route   GET /api/v1/tasks?page=1&limit=10
// @access  Private (USER, ADMIN)
export const getTasks = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // ADMIN sees all tasks, USER sees only their own tasks
        const where = req.user.role === 'ADMIN' ? {} : { userId: req.user.id };

        const include = req.user.role === 'ADMIN'
            ? { user: { select: { id: true, name: true, email: true } } }
            : undefined;

        const [tasks, total] = await Promise.all([
            prisma.task.findMany({
                where,
                include,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            prisma.task.count({ where }),
        ]);

        const totalPages = Math.ceil(total / limit);

        res.status(200).json(formatResponse(true, 'Tasks retrieved', {
            tasks,
            pagination: {
                total,
                page,
                limit,
                totalPages,
            },
        }));
    } catch (error) {
        next(error);
    }
};

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private (Owner, ADMIN)
export const getTaskById = async (req, res, next) => {
    try {
        const task = await prisma.task.findUnique({
            where: { id: req.params.id },
            include: {
                user: { select: { id: true, name: true, email: true } },
            },
        });

        if (!task) {
            return res.status(404).json(formatResponse(false, 'Task not found'));
        }

        // Check ownership or admin
        if (task.userId !== req.user.id && req.user.role !== 'ADMIN') {
            return res.status(403).json(formatResponse(false, 'Not authorized to access this task'));
        }

        res.status(200).json(formatResponse(true, 'Task retrieved', { task }));
    } catch (error) {
        next(error);
    }
};

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private (Owner, ADMIN)
export const updateTask = async (req, res, next) => {
    try {
        const task = await prisma.task.findUnique({
            where: { id: req.params.id },
        });

        if (!task) {
            return res.status(404).json(formatResponse(false, 'Task not found'));
        }

        // Check ownership or admin
        if (task.userId !== req.user.id && req.user.role !== 'ADMIN') {
            return res.status(403).json(formatResponse(false, 'Not authorized to update this task'));
        }

        const updatedTask = await prisma.task.update({
            where: { id: req.params.id },
            data: req.body,
        });

        res.status(200).json(formatResponse(true, 'Task updated successfully', { task: updatedTask }));
    } catch (error) {
        next(error);
    }
};

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
// @access  Private (ADMIN only)
export const deleteTask = async (req, res, next) => {
    try {
        const task = await prisma.task.findUnique({
            where: { id: req.params.id },
        });

        if (!task) {
            return res.status(404).json(formatResponse(false, 'Task not found'));
        }

        // Admins only according to requirements
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json(formatResponse(false, 'Only ADMINs are authorized to delete tasks'));
        }

        await prisma.task.delete({
            where: { id: req.params.id },
        });

        res.status(200).json(formatResponse(true, 'Task deleted successfully'));
    } catch (error) {
        next(error);
    }
};
