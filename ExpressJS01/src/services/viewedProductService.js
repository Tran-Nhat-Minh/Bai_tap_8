const ViewedProduct = require('../models/viewedProduct');
const Product = require('../models/product');

const addViewedProduct = async (userId, productId) => {
  try {
    // Verify product exists
    const product = await Product.findOne({ _id: productId });
    if (!product) {
      throw new Error('Sản phẩm không tồn tại');
    }

    // Update or create viewed product entry
    const viewed = await ViewedProduct.findOneAndUpdate(
      { userId, productId },
      { $inc: { viewCount: 1 } },
      { upsert: true, new: true }
    );

    // Also increment product views counter
    await Product.findByIdAndUpdate(productId, {
      $inc: { views: 1 }
    });

    return viewed;
  } catch (error) {
    console.log('Add viewed product error:', error);
    throw error;
  }
};

const getUserViewedProducts = async (userId, limit = 20) => {
  try {
    const viewedProducts = await ViewedProduct.find({ userId });
    const sorted = viewedProducts.sort((a, b) => new Date(b.viewedAt) - new Date(a.viewedAt));
    const limited = sorted.slice(0, limit);

    // Get product details
    const products = await Promise.all(
      limited.map(async (viewed) => {
        const product = await Product.findOne({ _id: viewed.productId });
        return product ? {
          ...product.toObject ? product.toObject() : product,
          viewedAt: viewed.viewedAt,
          viewCount: viewed.viewCount
        } : null;
      })
    );

    return products.filter(p => p !== null);
  } catch (error) {
    console.log('Get viewed products error:', error);
    throw error;
  }
};

const getSimilarProducts = async (productId, limit = 10) => {
  try {
    const product = await Product.findOne({ _id: productId });
    if (!product) {
      throw new Error('Sản phẩm không tồn tại');
    }

    // Find products in the same category
    const similarProducts = await Product.find({ 
      categoryId: product.categoryId,
      _id: { $ne: productId } // Exclude current product
    });

    // Sort by views (popular products first)
    const sorted = similarProducts.sort((a, b) => (b.views || 0) - (a.views || 0));
    
    // Limit results
    return sorted.slice(0, limit);
  } catch (error) {
    console.log('Get similar products error:', error);
    throw error;
  }
};

const getProductViewCount = async (productId) => {
  try {
    const count = await ViewedProduct.countDocuments({ productId });
    return count;
  } catch (error) {
    console.log('Get product view count error:', error);
    return 0;
  }
};

module.exports = {
  addViewedProduct,
  getUserViewedProducts,
  getSimilarProducts,
  getProductViewCount
};

