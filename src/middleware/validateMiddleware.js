/**
 * Reusable Zod validation middleware.
 * Usage: router.post('/route', validate(schema), handler)
 *
 * On success: replaces req.body with parsed/sanitized data and calls next()
 * On failure: passes the ZodError to the global error handler
 */
export const validate = (schema) => (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        return next(result.error);
    }
    req.body = result.data;
    next();
};
