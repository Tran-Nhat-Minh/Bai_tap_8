const { body, validationResult } = require('express-validator');

// Validation rules for login
const loginValidation = [
    body('email')
        .isEmail()
        .withMessage('Email không hợp lệ')
        .notEmpty()
        .withMessage('Email là bắt buộc'),
    body('password')
        .notEmpty()
        .withMessage('Password là bắt buộc')
        .isLength({ min: 1 })
        .withMessage('Password không được để trống')
];

// Validation rules for register
const registerValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Tên là bắt buộc')
        .isLength({ min: 2 })
        .withMessage('Tên phải có ít nhất 2 ký tự'),
    body('email')
        .isEmail()
        .withMessage('Email không hợp lệ')
        .notEmpty()
        .withMessage('Email là bắt buộc'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password phải có ít nhất 8 ký tự')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password phải có ít nhất 1 chữ hoa, 1 chữ thường và 1 số')
        .notEmpty()
        .withMessage('Password là bắt buộc')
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
    loginValidation,
    registerValidation,
    validate
};

