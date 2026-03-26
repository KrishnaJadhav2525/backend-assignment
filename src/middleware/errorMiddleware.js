import { formatResponse } from '../utils/responseFormatter.js';
import { z } from 'zod';

export const notFound = (req, res, next) => {
    res.status(404).json(
        formatResponse(false, `Route not found: ${req.method} ${req.originalUrl}`)
    );
};

export const errorHandler = (err, req, res, next) => {
    let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    let message = err.message;
    let responseData = null;

    // Handle Zod Validation Errors
    if (err instanceof z.ZodError) {
        statusCode = 400;
        return res.status(statusCode).json({
            success: false,
            message: 'Validation failed',
            errors: err.errors.map((e) => ({
                field: e.path.join('.'),
                message: e.message,
            })),
        });
    }

    // Handle Prisma unique constraint errors
    if (err.code === 'P2002') {
        statusCode = 400;
        message = 'Duplicate field value entered';
    }

    // Safely build response data — avoid spreading arrays
    if (err.data) {
        responseData = Array.isArray(err.data) ? err.data : { ...err.data };
    }

    res.status(statusCode).json(
        formatResponse(false, message, {
            ...(responseData || {}),
            stack: process.env.NODE_ENV === 'production' ? null : err.stack,
        })
    );
};
