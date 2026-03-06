import prisma from '../config/db.js';
import { formatResponse } from '../utils/responseFormatter.js';
import { z } from 'zod';

// Validation Schemas
const createTaskSchema = z.object({
    title: z.string().min(1, 'Title is required').max(255),
    description: z.string().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
});

const updateTaskSchema = z.object({
    title: z.string().min(1, 'Title is required').max(255).optional(),
    description: z.string().optional(),
    status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
});

// @desc    Create new task
// @route   POST /api/v1/tasks
// @access  Private (USER, ADMIN)
export const createTask = async (req, res) => {
    try {
        const validatedData = createTaskSchema.parse(req.body);

        const task = await prisma.task.create({
            data: {
                ...validatedData,
                userId: req.user.id,
            },
        });

        res.status(201).json(formatResponse(true, 'Task created successfully', { task }));
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json(formatResponse(false, 'Validation error', error.errors));
        }
        res.status(500).json(formatResponse(false, 'Server Error', error.message));
    }
};

// @desc    Get all tasks
// @route   GET /api/v1/tasks
// @access  Private (USER, ADMIN)
export const getTasks = async (req, res) => {
    try {
        let tasks;

        // ADMIN sees all tasks, USER sees only their own tasks
        if (req.user.role === 'ADMIN') {
            tasks = await prisma.task.findMany({
                include: {
                    user: {
                        select: { id: true, name: true, email: true },
                    },
                },
            });
        } else {
            tasks = await prisma.task.findMany({
                where: { userId: req.user.id },
            });
        }

        res.status(200).json(formatResponse(true, 'Tasks retrieved', { tasks }));
    } catch (error) {
        res.status(500).json(formatResponse(false, 'Server Error', error.message));
    }
};

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private (Owner, ADMIN)
export const getTaskById = async (req, res) => {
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
        res.status(500).json(formatResponse(false, 'Server Error', error.message));
    }
};

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private (Owner, ADMIN)
export const updateTask = async (req, res) => {
    try {
        const validatedData = updateTaskSchema.parse(req.body);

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
            data: validatedData,
        });

        res.status(200).json(formatResponse(true, 'Task updated successfully', { task: updatedTask }));
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json(formatResponse(false, 'Validation error', error.errors));
        }
        res.status(500).json(formatResponse(false, 'Server Error', error.message));
    }
};

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
// @access  Private (ADMIN only)
export const deleteTask = async (req, res) => {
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
        res.status(500).json(formatResponse(false, 'Server Error', error.message));
    }
};
