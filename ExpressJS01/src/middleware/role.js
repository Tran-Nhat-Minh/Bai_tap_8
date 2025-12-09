// Role-Based Access Control middleware

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            EC: 401,
            EM: "Bạn cần đăng nhập để thực hiện thao tác này"
        });
    }
    
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            EC: 403,
            EM: "Bạn không có quyền truy cập. Chỉ admin mới có thể thực hiện thao tác này."
        });
    }
    
    next();
};

// Middleware to check if user is user (regular user)
const isUser = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            EC: 401,
            EM: "Bạn cần đăng nhập để thực hiện thao tác này"
        });
    }
    
    if (req.user.role !== 'user' && req.user.role !== 'admin') {
        return res.status(403).json({
            EC: 403,
            EM: "Bạn không có quyền truy cập"
        });
    }
    
    next();
};

// Middleware to check if user is admin or user
const isAdminOrUser = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            EC: 401,
            EM: "Bạn cần đăng nhập để thực hiện thao tác này"
        });
    }
    
    if (req.user.role !== 'admin' && req.user.role !== 'user') {
        return res.status(403).json({
            EC: 403,
            EM: "Bạn không có quyền truy cập"
        });
    }
    
    next();
};

module.exports = {
    isAdmin,
    isUser,
    isAdminOrUser
};

