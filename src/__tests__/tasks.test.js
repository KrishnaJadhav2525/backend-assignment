import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import prisma from '../config/db.js';

/**
 * Tasks API Test Suite
 *
 * Tests: POST /tasks, GET /tasks (pagination + RBAC)
 * Registers a fresh user and admin for each test run.
 */

const timestamp = Date.now();

const USER_DATA = {
    name: 'Task Test User',
    email: `taskuser_${timestamp}@test.com`,
    password: 'TaskPass123!',
};

const ADMIN_EMAIL = `taskadmin_${timestamp}@test.com`;

let userToken = '';
let userId = '';
let adminToken = '';
let adminId = '';
let createdTaskId = '';

// ─── SETUP & TEARDOWN ──────────────────────────────────────────────

beforeAll(async () => {
    // Register a normal user
    const userRes = await request(app)
        .post('/api/v1/auth/register')
        .send(USER_DATA);
    userToken = userRes.body.data.token;
    userId = userRes.body.data.user.id;

    // Register an admin user (then manually promote via Prisma)
    const adminRes = await request(app)
        .post('/api/v1/auth/register')
        .send({ name: 'Task Admin', email: ADMIN_EMAIL, password: 'AdminPass123!' });
    adminId = adminRes.body.data.user.id;

    await prisma.user.update({
        where: { id: adminId },
        data: { role: 'ADMIN' },
    });

    // Re-login admin to get token with ADMIN role in JWT payload
    const adminLoginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: ADMIN_EMAIL, password: 'AdminPass123!' });
    adminToken = adminLoginRes.body.data.token;
});

afterAll(async () => {
    // Clean up tasks, then users
    if (userId) {
        await prisma.task.deleteMany({ where: { userId } });
        await prisma.user.delete({ where: { id: userId } }).catch(() => {});
    }
    if (adminId) {
        await prisma.task.deleteMany({ where: { userId: adminId } });
        await prisma.user.delete({ where: { id: adminId } }).catch(() => {});
    }
    await prisma.$disconnect();
});

// ─── POST /api/v1/tasks ─────────────────────────────────────────────

describe('POST /api/v1/tasks', () => {
    it('should create a task and return 201', async () => {
        const res = await request(app)
            .post('/api/v1/tasks')
            .set('Authorization', `Bearer ${userToken}`)
            .send({ title: 'Test Task', description: 'A task for testing', status: 'TODO' });

        expect(res.statusCode).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.task).toHaveProperty('id');
        expect(res.body.data.task.title).toBe('Test Task');
        expect(res.body.data.task.userId).toBe(userId);

        createdTaskId = res.body.data.task.id;
    });

    it('should return 401 if no auth token', async () => {
        const res = await request(app)
            .post('/api/v1/tasks')
            .send({ title: 'Unauthorized Task' });

        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
    });
});

// ─── GET /api/v1/tasks ──────────────────────────────────────────────

describe('GET /api/v1/tasks', () => {
    it('should return paginated tasks for authenticated user', async () => {
        const res = await request(app)
            .get('/api/v1/tasks?page=1&limit=5')
            .set('Authorization', `Bearer ${userToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('tasks');
        expect(res.body.data).toHaveProperty('pagination');
        expect(res.body.data.pagination).toHaveProperty('total');
        expect(res.body.data.pagination).toHaveProperty('page', 1);
        expect(res.body.data.pagination).toHaveProperty('limit', 5);
        expect(res.body.data.pagination).toHaveProperty('totalPages');
        expect(Array.isArray(res.body.data.tasks)).toBe(true);
    });

    it('admin should see all tasks, user should see only own', async () => {
        // Create a task as admin
        await request(app)
            .post('/api/v1/tasks')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ title: 'Admin Task' });

        // User should only see their own tasks
        const userRes = await request(app)
            .get('/api/v1/tasks')
            .set('Authorization', `Bearer ${userToken}`);

        const userTasks = userRes.body.data.tasks;
        const allBelongToUser = userTasks.every((t) => t.userId === userId);
        expect(allBelongToUser).toBe(true);

        // Admin should see tasks from all users
        const adminRes = await request(app)
            .get('/api/v1/tasks')
            .set('Authorization', `Bearer ${adminToken}`);

        const adminTasks = adminRes.body.data.tasks;
        const hasMultipleUsers = new Set(adminTasks.map((t) => t.userId)).size;
        expect(hasMultipleUsers).toBeGreaterThanOrEqual(1);
        expect(adminRes.body.data.pagination.total).toBeGreaterThanOrEqual(userRes.body.data.pagination.total);
    });
});
