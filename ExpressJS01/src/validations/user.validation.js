const { body, validationResult } = require('express-validator');

// Validation rules for update user profile
const updateUserValidation = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2 })
        .withMessage('Tên phải có ít nhất 2 ký tự'),
    body('email')
        .optional()
        .isEmail()
        .withMessage('Email không hợp lệ'),
    body('password')
        .optional()
        .isLength({ min: 8 })
        .withMessage('Password phải có ít nhất 8 ký tự')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password phải có ít nhất 1 chữ hoa, 1 chữ thường và 1 số')
];

// Middleware to handle validation errors
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            EC: 1,
            EM: 'Validation failed',
            errors: errors.array()
        });
    }
    next();
};

module.exports = {
    updateUserValidation,
    validate
};

