import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';
import { formatResponse } from '../utils/responseFormatter.js';

export const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get user from the token
            req.user = await prisma.user.findUnique({
                where: { id: decoded.id },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                },
            });

            if (!req.user) {
                return res.status(401).json(formatResponse(false, 'Not authorized, user not found'));
            }

            next();
        } catch (error) {
            console.error(error);
            return res.status(401).json(formatResponse(false, 'Not authorized, token failed'));
        }
    }

    if (!token) {
        return res.status(401).json(formatResponse(false, 'Not authorized, no token'));
    }
};

// Role-based access control middleware
export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json(formatResponse(false, 'User not authenticated'));
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json(formatResponse(false, `User role '${req.user.role}' is not authorized to access this route`));
        }

        next();
    };
};
