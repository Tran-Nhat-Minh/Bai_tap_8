const { body, validationResult } = require('express-validator');

// Validation rules for create product
const createProductValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Tên sản phẩm là bắt buộc')
        .isLength({ min: 2 })
        .withMessage('Tên sản phẩm phải có ít nhất 2 ký tự'),
    body('description')
        .optional()
        .trim(),
    body('price')
        .notEmpty()
        .withMessage('Giá là bắt buộc')
        .isNumeric()
        .withMessage('Giá phải là số')
        .isFloat({ min: 0 })
        .withMessage('Giá phải lớn hơn hoặc bằng 0'),
    body('quantity')
        .notEmpty()
        .withMessage('Số lượng là bắt buộc')
        .isInt({ min: 0 })
        .withMessage('Số lượng phải là số nguyên dương'),
    body('categoryId')
        .notEmpty()
        .withMessage('Danh mục là bắt buộc'),
    body('image')
        .optional()
        .isURL()
        .withMessage('URL hình ảnh không hợp lệ')
];

// Validation rules for update product
const updateProductValidation = [
    body('name')
        .optional()
        .trim()
        .isLength({ min: 2 })
        .withMessage('Tên sản phẩm phải có ít nhất 2 ký tự'),
    body('description')
        .optional()
        .trim(),
    body('price')
        .optional()
        .isNumeric()
        .withMessage('Giá phải là số')
        .isFloat({ min: 0 })
        .withMessage('Giá phải lớn hơn hoặc bằng 0'),
    body('quantity')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Số lượng phải là số nguyên dương'),
    body('categoryId')
        .optional(),
    body('image')
        .optional()
        .isURL()
        .withMessage('URL hình ảnh không hợp lệ')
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
    createProductValidation,
    updateProductValidation,
    validate
};

