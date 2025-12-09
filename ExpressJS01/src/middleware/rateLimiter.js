const rateLimit = require('express-rate-limit');

// Check if we're in development mode
const isDevelopment = process.env.NODE_ENV !== 'production';

// Rate limiter for auth routes (login/register)
// More lenient in development mode for easier testing
const authLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: isDevelopment ? 50 : 5, // 50 requests in dev, 5 in production
    message: {
        EC: 429,
        EM: 'Quá nhiều yêu cầu đăng nhập/đăng ký. Vui lòng thử lại sau 1 phút.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    // Use memory store (default) - will reset when server restarts
});

// Rate limiter for public routes (products, categories)
const publicLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: isDevelopment ? 1000 : 100, // 1000 requests in dev, 100 in production
    message: {
        EC: 429,
        EM: 'Quá nhiều yêu cầu. Vui lòng thử lại sau 15 phút.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

module.exports = {
    authLimiter,
    publicLimiter
};

