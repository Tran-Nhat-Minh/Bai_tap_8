const {
  addViewedProduct,
  getUserViewedProducts,
  getSimilarProducts,
  getProductViewCount
} = require('../services/viewedProductService');

const addViewed = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp productId"
      });
    }

    const viewed = await addViewedProduct(userId, productId);

    return res.status(200).json({
      EC: 0,
      EM: "Đã ghi nhận lượt xem",
      data: viewed
    });
  } catch (error) {
    console.log(">>> Error in addViewed:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể ghi nhận lượt xem"
    });
  }
};

const getViewedProducts = async (req, res) => {
  try {
    const userId = req.user._id;
    const limit = parseInt(req.query.limit) || 20;

    const products = await getUserViewedProducts(userId, limit);

    return res.status(200).json({
      EC: 0,
      EM: "Lấy danh sách sản phẩm đã xem thành công",
      data: products
    });
  } catch (error) {
    console.log(">>> Error in getViewedProducts:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể lấy danh sách sản phẩm đã xem"
    });
  }
};

const getSimilar = async (req, res) => {
  try {
    const productId = req.params.productId || req.params.id;
    const limit = parseInt(req.query.limit) || 10;

    if (!productId) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp productId (param 'id' hoặc 'productId')"
      });
    }

    const products = await getSimilarProducts(productId, limit);

    return res.status(200).json({
      EC: 0,
      EM: "Lấy sản phẩm tương tự thành công",
      data: products
    });
  } catch (error) {
    console.log(">>> Error in getSimilar:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể lấy sản phẩm tương tự"
    });
  }
};

const getViewCount = async (req, res) => {
  try {
    const productId = req.params.productId || req.params.id;

    if (!productId) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp productId (param 'id' hoặc 'productId')"
      });
    }

    const count = await getProductViewCount(productId);

    return res.status(200).json({
      EC: 0,
      EM: "Lấy số lượt xem thành công",
      data: { viewCount: count }
    });
  } catch (error) {
    console.log(">>> Error in getViewCount:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể lấy số lượt xem"
    });
  }
};

module.exports = {
  addViewed,
  getViewedProducts,
  getSimilar,
  getViewCount
};

