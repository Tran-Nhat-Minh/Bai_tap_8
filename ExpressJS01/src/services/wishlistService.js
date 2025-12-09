const Wishlist = require('../models/wishlist');
const Product = require('../models/product');

const addToWishlist = async (userId, productId) => {
  try {
    // Verify product exists
    const product = await Product.findOne({ _id: productId });
    if (!product) {
      throw new Error('Sản phẩm không tồn tại');
    }

    // Check if already in wishlist
    const existing = await Wishlist.findOne({ userId, productId });
    if (existing) {
      throw new Error('Sản phẩm đã có trong danh sách yêu thích');
    }

    const wishlistItem = await Wishlist.create({ userId, productId });
    return wishlistItem;
  } catch (error) {
    console.log('Add to wishlist error:', error);
    throw error;
  }
};

const removeFromWishlist = async (userId, productId) => {
  try {
    const result = await Wishlist.deleteOne({ userId, productId });
    if (result.deletedCount === 0) {
      throw new Error('Sản phẩm không có trong danh sách yêu thích');
    }
    return { success: true, message: 'Đã xóa khỏi danh sách yêu thích' };
  } catch (error) {
    console.log('Remove from wishlist error:', error);
    throw error;
  }
};

const getUserWishlist = async (userId) => {
  try {
    const wishlistItems = await Wishlist.find({ userId });
    const productIds = wishlistItems.map(item => item.productId);
    
    // Get product details
    const products = await Promise.all(
      productIds.map(async (productId) => {
        const product = await Product.findOne({ _id: productId });
        return product ? {
          ...product.toObject ? product.toObject() : product,
          wishlistId: wishlistItems.find(w => String(w.productId) === String(productId))._id,
          addedAt: wishlistItems.find(w => String(w.productId) === String(productId)).createdAt
        } : null;
      })
    );

    return products.filter(p => p !== null);
  } catch (error) {
    console.log('Get wishlist error:', error);
    throw error;
  }
};

const checkWishlistStatus = async (userId, productId) => {
  try {
    const wishlistItem = await Wishlist.findOne({ userId, productId });
    return { isInWishlist: !!wishlistItem };
  } catch (error) {
    console.log('Check wishlist status error:', error);
    return { isInWishlist: false };
  }
};

module.exports = {
  addToWishlist,
  removeFromWishlist,
  getUserWishlist,
  checkWishlistStatus
};

