const {
  createReview,
  updateReview,
  deleteReview,
  getProductReviews,
  getUserReviews,
  getProductRating
} = require('../services/reviewService');

const addReview = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId, rating, comment, images, orderId } = req.body;

    if (!productId || !rating) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp productId và rating"
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        EC: 1,
        EM: "Rating phải từ 1 đến 5"
      });
    }

    const review = await createReview(userId, productId, rating, comment, images, orderId);

    return res.status(201).json({
      EC: 0,
      EM: "Đánh giá thành công",
      data: review
    });
  } catch (error) {
    console.log(">>> Error in addReview:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể tạo đánh giá"
    });
  }
};

const updateReviewHandler = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const { rating, comment, images } = req.body;

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({
        EC: 1,
        EM: "Rating phải từ 1 đến 5"
      });
    }

    const review = await updateReview(id, userId, rating, comment, images);

    return res.status(200).json({
      EC: 0,
      EM: "Cập nhật đánh giá thành công",
      data: review
    });
  } catch (error) {
    console.log(">>> Error in updateReview:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể cập nhật đánh giá"
    });
  }
};

const deleteReviewHandler = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;

    const result = await deleteReview(id, userId);

    return res.status(200).json({
      EC: 0,
      EM: result.message,
      data: result
    });
  } catch (error) {
    console.log(">>> Error in deleteReview:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể xóa đánh giá"
    });
  }
};

const getReviews = async (req, res) => {
  try {
    const productId = req.params.productId || req.params.id;
    const skip = parseInt(req.query.skip) || 0;
    const limit = parseInt(req.query.limit) || 20;

    if (!productId) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp productId (param 'id' hoặc 'productId')"
      });
    }

    const result = await getProductReviews(productId, skip, limit);

    return res.status(200).json({
      EC: 0,
      EM: "Lấy đánh giá thành công",
      data: result
    });
  } catch (error) {
    console.log(">>> Error in getReviews:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể lấy đánh giá"
    });
  }
};

const getUserReviewsHandler = async (req, res) => {
  try {
    const userId = req.user._id;
    const reviews = await getUserReviews(userId);

    return res.status(200).json({
      EC: 0,
      EM: "Lấy đánh giá của user thành công",
      data: reviews
    });
  } catch (error) {
    console.log(">>> Error in getUserReviews:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể lấy đánh giá"
    });
  }
};

const getRating = async (req, res) => {
  try {
    const productId = req.params.productId || req.params.id;

    if (!productId) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp productId (param 'id' hoặc 'productId')"
      });
    }

    const rating = await getProductRating(productId);

    return res.status(200).json({
      EC: 0,
      EM: "Lấy rating thành công",
      data: rating
    });
  } catch (error) {
    console.log(">>> Error in getRating:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể lấy rating"
    });
  }
};

module.exports = {
  addReview,
  updateReviewHandler,
  deleteReviewHandler,
  getReviews,
  getUserReviewsHandler,
  getRating
};

