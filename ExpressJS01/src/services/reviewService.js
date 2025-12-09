const Review = require('../models/review');
const Order = require('../models/order');
const Product = require('../models/product');
const User = require('../models/user');

const createReview = async (userId, productId, rating, comment, images = [], orderId = null) => {
  try {
    // Verify product exists
    const product = await Product.findOne({ _id: productId });
    if (!product) {
      throw new Error('Sản phẩm không tồn tại');
    }

    // Require orderId: reviews must be created from a completed (delivered) order
    if (!orderId) {
      throw new Error('Bạn chỉ có thể đánh giá sau khi hoàn tất đơn hàng. Vui lòng đánh giá từ trang "Đơn hàng của tôi".');
    }

    // Validate order
    const order = await Order.findOne({ _id: orderId });
    if (!order) {
      throw new Error('Đơn hàng không tồn tại');
    }
    if (String(order.userId) !== String(userId)) {
      throw new Error('Bạn không có quyền đánh giá sản phẩm này từ đơn hàng này');
    }
    if (order.status !== 'delivered') {
      throw new Error('Bạn chỉ có thể đánh giá khi đơn hàng ở trạng thái "delivered" (đã giao)');
    }

    // Check that this order contains the product
    const contains = order.items.some(item => String(item.productId) === String(productId));
    if (!contains) {
      throw new Error('Sản phẩm không thuộc đơn hàng được chỉ định');
    }

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({ userId, productId });
    if (existingReview) {
      throw new Error('Bạn đã đánh giá sản phẩm này rồi');
    }

    const review = await Review.create({
      userId,
      productId,
      rating,
      comment: comment || '',
      images: images || [],
      orderId,
      verifiedPurchase: true
    });

    // Update product average rating
    await updateProductRating(productId);

    return review;
  } catch (error) {
    console.log('Create review error:', error);
    throw error;
  }
};

const updateReview = async (reviewId, userId, rating, comment, images = []) => {
  try {
    const review = await Review.findOne({ _id: reviewId });
    if (!review) {
      throw new Error('Đánh giá không tồn tại');
    }

    if (String(review.userId) !== String(userId)) {
      throw new Error('Bạn không có quyền sửa đánh giá này');
    }

    const updated = await Review.findByIdAndUpdate(reviewId, {
      rating,
      comment: comment || '',
      images: images || []
    }, { new: true });

    // Update product average rating
    await updateProductRating(review.productId);

    return updated;
  } catch (error) {
    console.log('Update review error:', error);
    throw error;
  }
};

const deleteReview = async (reviewId, userId) => {
  try {
    const review = await Review.findOne({ _id: reviewId });
    if (!review) {
      throw new Error('Đánh giá không tồn tại');
    }

    if (String(review.userId) !== String(userId)) {
      throw new Error('Bạn không có quyền xóa đánh giá này');
    }

    await Review.findByIdAndDelete(reviewId);

    // Update product average rating
    await updateProductRating(review.productId);

    return { success: true, message: 'Đã xóa đánh giá' };
  } catch (error) {
    console.log('Delete review error:', error);
    throw error;
  }
};

const getProductReviews = async (productId, skip = 0, limit = 20) => {
  try {
    const reviews = await Review.find({ productId });
    const total = reviews.length;
    
    // Paginate
    const paginatedReviews = reviews.slice(skip, skip + limit);

    // Enrich reviews with reviewer info (name, email) when possible
    const detailedReviews = await Promise.all(paginatedReviews.map(async (r) => {
      try {
        // Convert Mongoose document to plain object if necessary so dates serialize correctly
        const plain = r && typeof r.toObject === 'function' ? r.toObject() : { ...r };
        const user = await User.findOne({ _id: plain.userId });
        const reviewer = user ? { name: user.name || null, email: user.email || null } : null;
        return { ...plain, reviewer };
      } catch (e) {
        const plain = r && typeof r.toObject === 'function' ? r.toObject() : { ...r };
        return { ...plain, reviewer: null };
      }
    }));

    // Calculate rating statistics
    const ratingStats = {
      5: reviews.filter(r => r.rating === 5).length,
      4: reviews.filter(r => r.rating === 4).length,
      3: reviews.filter(r => r.rating === 3).length,
      2: reviews.filter(r => r.rating === 2).length,
      1: reviews.filter(r => r.rating === 1).length
    };

    const averageRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    return {
      reviews: detailedReviews,
      total,
      skip,
      limit,
      averageRating: Math.round(averageRating * 10) / 10,
      ratingStats
    };
  } catch (error) {
    console.log('Get product reviews error:', error);
    throw error;
  }
};

const getUserReviews = async (userId) => {
  try {
    const reviews = await Review.find({ userId });
    return reviews;
  } catch (error) {
    console.log('Get user reviews error:', error);
    throw error;
  }
};

const updateProductRating = async (productId) => {
  try {
    const reviews = await Review.find({ productId });
    if (reviews.length === 0) return;

    const averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    const totalReviews = reviews.length;

    // Update product with rating info (if product model supports it)
    // This would require adding rating fields to product model
    // For now, we'll just return the calculated rating
    return {
      averageRating: Math.round(averageRating * 10) / 10,
      totalReviews
    };
  } catch (error) {
    console.log('Update product rating error:', error);
    return null;
  }
};

const getProductRating = async (productId) => {
  try {
    const reviews = await Review.find({ productId });
    if (reviews.length === 0) {
      return { averageRating: 0, totalReviews: 0 };
    }

    const averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    return {
      averageRating: Math.round(averageRating * 10) / 10,
      totalReviews: reviews.length
    };
  } catch (error) {
    console.log('Get product rating error:', error);
    return { averageRating: 0, totalReviews: 0 };
  }
};

module.exports = {
  createReview,
  updateReview,
  deleteReview,
  getProductReviews,
  getUserReviews,
  getProductRating
};

