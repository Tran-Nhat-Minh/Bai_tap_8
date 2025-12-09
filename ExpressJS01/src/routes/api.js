const express = require('express');
const { createUser, createAdmin, handleLogin, getUser, getAccount, updateUserProfile } = require('../controllers/userController');
const { createProduct, getProducts, getProductById, updateProduct, deleteProduct, searchProducts } = require('../controllers/productController');
const { createCategory, getCategories, getCategoryById, getCategoryProducts, updateCategory, deleteCategory } = require('../controllers/categoryController');
const { addWishlist, removeWishlist, getWishlist, checkWishlist } = require('../controllers/wishlistController');
const { addReview, updateReviewHandler, deleteReviewHandler, getReviews, getUserReviewsHandler, getRating } = require('../controllers/reviewController');
const { createOrderHandler, getOrders, getOrder, updateOrder, getPurchaseCount } = require('../controllers/orderController');
const { addViewed, getViewedProducts, getSimilar, getViewCount } = require('../controllers/viewedProductController');
const auth = require('../middleware/auth');
const { isAdmin, isUser, isAdminOrUser } = require('../middleware/role');
const { authLimiter, publicLimiter } = require('../middleware/rateLimiter');
const { loginValidation, registerValidation, validate: validateAuth } = require('../validations/auth.validation');
const { createProductValidation, updateProductValidation, validate: validateProduct } = require('../validations/product.validation');
const { createCategoryValidation, updateCategoryValidation, validate: validateCategory } = require('../validations/category.validation');
const { updateUserValidation, validate: validateUser } = require('../validations/user.validation');

const routerAPI = express.Router();

// Public routes (no auth required)
routerAPI.get("/", (req, res) => {
    return res.status(200).json("hello world api")
})

// Seed data endpoint (for development)
const { seedData } = require('../controllers/seedController');
routerAPI.post("/seed", seedData);

// Auth routes with rate limiting and validation
routerAPI.post("/register", authLimiter, registerValidation, validateAuth, createUser);
routerAPI.post("/login", authLimiter, loginValidation, validateAuth, handleLogin);
// Create admin endpoint (public for development, should be protected in production)
routerAPI.post("/create-admin", createAdmin);

// Public product routes with rate limiting
routerAPI.get("/products", publicLimiter, getProducts);
routerAPI.get("/products/search", publicLimiter, searchProducts);
routerAPI.get("/products/:id", publicLimiter, getProductById);
routerAPI.get("/products/:id/reviews", publicLimiter, getReviews);
routerAPI.get("/products/:id/rating", publicLimiter, getRating);
routerAPI.get("/products/:id/similar", publicLimiter, getSimilar);
routerAPI.get("/products/:id/purchase-count", publicLimiter, getPurchaseCount);
routerAPI.get("/products/:id/view-count", publicLimiter, getViewCount);

// Public category routes with rate limiting
routerAPI.get("/categories", publicLimiter, getCategories);
routerAPI.get("/categories/:id", publicLimiter, getCategoryById);
routerAPI.get("/categories/:id/products", publicLimiter, getCategoryProducts);

// Protected routes (require authentication)
routerAPI.use(auth);

// User routes (require user role)
routerAPI.get("/user", getUser);
routerAPI.get("/account", getAccount);
routerAPI.put("/user/profile", isUser, updateUserValidation, validateUser, updateUserProfile);

// Admin-only product routes
routerAPI.post("/products", isAdmin, createProductValidation, validateProduct, createProduct);
routerAPI.put("/products/:id", isAdmin, updateProductValidation, validateProduct, updateProduct);
routerAPI.delete("/products/:id", isAdmin, deleteProduct);

// Admin-only category routes
routerAPI.post("/categories", isAdmin, createCategoryValidation, validateCategory, createCategory);
routerAPI.put("/categories/:id", isAdmin, updateCategoryValidation, validateCategory, updateCategory);
routerAPI.delete("/categories/:id", isAdmin, deleteCategory);

// Wishlist routes (require authentication)
routerAPI.post("/wishlist", isUser, addWishlist);
routerAPI.delete("/wishlist/:productId", isUser, removeWishlist);
routerAPI.get("/wishlist", isUser, getWishlist);
routerAPI.get("/wishlist/check/:productId", isUser, checkWishlist);

// Review routes
routerAPI.post("/reviews", isUser, addReview);
routerAPI.put("/reviews/:id", isUser, updateReviewHandler);
routerAPI.delete("/reviews/:id", isUser, deleteReviewHandler);
routerAPI.get("/reviews/user", isUser, getUserReviewsHandler);

// Order routes (require authentication)
routerAPI.post("/orders", isUser, createOrderHandler);
routerAPI.get("/orders", isUser, getOrders);
routerAPI.get("/orders/:id", isUser, getOrder);
routerAPI.put("/orders/:id/status", isUser, updateOrder);

// Viewed products routes (require authentication)
routerAPI.post("/viewed-products", isUser, addViewed);
routerAPI.get("/viewed-products", isUser, getViewedProducts);

module.exports = routerAPI;
