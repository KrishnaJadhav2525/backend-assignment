import { formatResponse } from '../utils/responseFormatter.js';
import { z } from 'zod';

export const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

export const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message;
    let data = null;

    // Handle Zod Validation Errors
    if (err instanceof z.ZodError) {
        statusCode = 400;
        message = 'Validation Error';
        data = err.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
        }));
    }

    // Handle Prisma connection or query errors
    if (err.code === 'P2002') {
        statusCode = 400;
        message = 'Duplicate field value entered';
    }

    res.status(statusCode).json(
        formatResponse(false, message, {
            ...data,
            stack: process.env.NODE_ENV === 'production' ? null : err.stack,
        })
    );
};
