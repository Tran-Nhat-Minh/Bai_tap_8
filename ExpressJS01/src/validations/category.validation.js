const { body, validationResult } = require('express-validator');

// Validation rules for create category
const createCategoryValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Tên danh mục là bắt buộc')
        .isLength({ min: 2 })
        .withMessage('Tên danh mục phải có ít nhất 2 ký tự'),
    body('description')
        .optional()
        .trim()
];

// Validation rules for update category
const updateCategoryValidation = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2 })
        .withMessage('Tên danh mục phải có ít nhất 2 ký tự'),
    body('description')
        .optional()
        .trim()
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
    createCategoryValidation,
    updateCategoryValidation,
    validate
};

