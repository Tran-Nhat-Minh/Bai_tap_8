const {
  addToWishlist,
  removeFromWishlist,
  getUserWishlist,
  checkWishlistStatus
} = require('../services/wishlistService');

const addWishlist = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp productId"
      });
    }

    const wishlistItem = await addToWishlist(userId, productId);

    return res.status(200).json({
      EC: 0,
      EM: "Đã thêm vào danh sách yêu thích",
      data: wishlistItem
    });
  } catch (error) {
    console.log(">>> Error in addWishlist:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể thêm vào danh sách yêu thích"
    });
  }
};

const removeWishlist = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;

    if (!productId) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp productId"
      });
    }

    const result = await removeFromWishlist(userId, productId);

    return res.status(200).json({
      EC: 0,
      EM: result.message,
      data: result
    });
  } catch (error) {
    console.log(">>> Error in removeWishlist:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể xóa khỏi danh sách yêu thích"
    });
  }
};

const getWishlist = async (req, res) => {
  try {
    const userId = req.user._id;
    const products = await getUserWishlist(userId);

    return res.status(200).json({
      EC: 0,
      EM: "Lấy danh sách yêu thích thành công",
      data: products
    });
  } catch (error) {
    console.log(">>> Error in getWishlist:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể lấy danh sách yêu thích"
    });
  }
};

const checkWishlist = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId } = req.params;

    if (!productId) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp productId"
      });
    }

    const status = await checkWishlistStatus(userId, productId);

    return res.status(200).json({
      EC: 0,
      EM: "Kiểm tra trạng thái thành công",
      data: status
    });
  } catch (error) {
    console.log(">>> Error in checkWishlist:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể kiểm tra trạng thái"
    });
  }
};

module.exports = {
  addWishlist,
  removeWishlist,
  getWishlist,
  checkWishlist
};

