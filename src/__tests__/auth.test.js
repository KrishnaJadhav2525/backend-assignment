import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import prisma from '../config/db.js';

/**
 * Auth API Test Suite
 *
 * Tests: POST /register, POST /login, GET /me
 * Uses the database configured in .env — for CI, set DATABASE_URL to a test database.
 */

const TEST_USER = {
    name: 'Test User',
    email: `testuser_${Date.now()}@test.com`,
    password: 'TestPass123!',
};

let authToken = '';
let userId = '';

// ─── SETUP & TEARDOWN ──────────────────────────────────────────────

afterAll(async () => {
    // Clean up test user and their tasks
    if (userId) {
        await prisma.task.deleteMany({ where: { userId } });
        await prisma.user.delete({ where: { id: userId } }).catch(() => {});
    }
    await prisma.$disconnect();
});

// ─── POST /api/v1/auth/register ─────────────────────────────────────

describe('POST /api/v1/auth/register', () => {
    it('should return 201 with token when valid data is given', async () => {
        const res = await request(app)
            .post('/api/v1/auth/register')
            .send(TEST_USER);

        expect(res.statusCode).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('token');
        expect(res.body.data).toHaveProperty('user');
        expect(res.body.data.user.email).toBe(TEST_USER.email);
        expect(res.body.data.user).not.toHaveProperty('password');

        // Save for later tests
        authToken = res.body.data.token;
        userId = res.body.data.user.id;
    });

    it('should return 400 when email already exists', async () => {
        const res = await request(app)
            .post('/api/v1/auth/register')
            .send(TEST_USER);

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toMatch(/already exists/i);
    });

    it('should return 400 when password is missing', async () => {
        const res = await request(app)
            .post('/api/v1/auth/register')
            .send({ name: 'No Pass', email: 'nopass@test.com' });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    it('should return 400 when email format is invalid', async () => {
        const res = await request(app)
            .post('/api/v1/auth/register')
            .send({ name: 'Bad Email', email: 'not-an-email', password: 'Password123!' });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });
});

// ─── POST /api/v1/auth/login ────────────────────────────────────────

describe('POST /api/v1/auth/login', () => {
    it('should return 200 with token for correct credentials', async () => {
        const res = await request(app)
            .post('/api/v1/auth/login')
            .send({ email: TEST_USER.email, password: TEST_USER.password });

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('token');
        expect(res.body.data).toHaveProperty('user');
        expect(res.body.data.user.email).toBe(TEST_USER.email);

        // Update token in case it changed
        authToken = res.body.data.token;
    });

    it('should return 401 for wrong password', async () => {
        const res = await request(app)
            .post('/api/v1/auth/login')
            .send({ email: TEST_USER.email, password: 'WrongPassword123!' });

        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
        expect(res.body.message).toMatch(/invalid/i);
    });

    it('should return 401 for non-existent email', async () => {
        const res = await request(app)
            .post('/api/v1/auth/login')
            .send({ email: 'nonexistent@nowhere.com', password: 'Password123!' });

        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
    });
});

// ─── GET /api/v1/auth/me ────────────────────────────────────────────

describe('GET /api/v1/auth/me', () => {
    it('should return 200 with user data when token is valid', async () => {
        const res = await request(app)
            .get('/api/v1/auth/me')
            .set('Authorization', `Bearer ${authToken}`);

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.data.user).toHaveProperty('id');
        expect(res.body.data.user).toHaveProperty('email');
        expect(res.body.data.user).toHaveProperty('role');
        expect(res.body.data.user).not.toHaveProperty('password');
    });

    it('should return 401 when no token is provided', async () => {
        const res = await request(app)
            .get('/api/v1/auth/me');

        expect(res.statusCode).toBe(401);
        expect(res.body.success).toBe(false);
    });
});
