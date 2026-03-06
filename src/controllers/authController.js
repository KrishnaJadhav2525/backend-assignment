import bcrypt from 'bcryptjs';
import generateToken from '../utils/generateToken.js';
import prisma from '../config/db.js';
import { formatResponse } from '../utils/responseFormatter.js';
import { z } from 'zod';

// Validation Schemas
const registerSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});

const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

// @desc    Register a new user
// @route   POST /api/v1/auth/register
// @access  Public
export const register = async (req, res) => {
    try {
        const validatedData = registerSchema.parse(req.body);
        const { name, email, password } = validatedData;

        // Check if user already exists
        const userExists = await prisma.user.findUnique({
            where: { email },
        });

        if (userExists) {
            return res.status(400).json(formatResponse(false, 'User already exists'));
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        // Generate token
        const token = generateToken(user.id, user.role);

        res.status(201).json(formatResponse(true, 'User registered successfully', { user, token }));
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json(formatResponse(false, 'Validation error', error.errors));
        }
        res.status(500).json(formatResponse(false, 'Server Error', error.message));
    }
};

// @desc    Auth user & get token
// @route   POST /api/v1/auth/login
// @access  Public
export const login = async (req, res) => {
    try {
        const validatedData = loginSchema.parse(req.body);
        const { email, password } = validatedData;

        // Find user by email
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return res.status(401).json(formatResponse(false, 'Invalid email or password'));
        }

        // Compare passwords
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json(formatResponse(false, 'Invalid email or password'));
        }

        // Generate token
        const token = generateToken(user.id, user.role);

        // Construct user object without password
        const userWithoutPassword = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };

        res.status(200).json(formatResponse(true, 'Login successful', { user: userWithoutPassword, token }));
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json(formatResponse(false, 'Validation error', error.errors));
        }
        res.status(500).json(formatResponse(false, 'Server Error', error.message));
    }
};

// @desc    Get current logged in user
// @route   GET /api/v1/auth/me
// @access  Private
export const getMe = async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        if (!user) {
            return res.status(404).json(formatResponse(false, 'User not found'));
        }

        res.status(200).json(formatResponse(true, 'User details retrieved', { user }));
    } catch (error) {
        res.status(500).json(formatResponse(false, 'Server Error', error.message));
    }
};
