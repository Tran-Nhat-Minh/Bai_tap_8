const {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrderStatus,
  getProductPurchaseCount
} = require('../services/orderService');

const createOrderHandler = async (req, res) => {
  try {
    const userId = req.user._id;
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp danh sách sản phẩm"
      });
    }

    if (!shippingAddress || !shippingAddress.name || !shippingAddress.address) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp địa chỉ giao hàng"
      });
    }

    const order = await createOrder(userId, items, shippingAddress, paymentMethod);

    return res.status(201).json({
      EC: 0,
      EM: "Tạo đơn hàng thành công",
      data: order
    });
  } catch (error) {
    console.log(">>> Error in createOrder:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể tạo đơn hàng"
    });
  }
};

const getOrders = async (req, res) => {
  try {
    const userId = req.user._id;
    const orders = await getUserOrders(userId);

    return res.status(200).json({
      EC: 0,
      EM: "Lấy danh sách đơn hàng thành công",
      data: orders
    });
  } catch (error) {
    console.log(">>> Error in getOrders:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể lấy danh sách đơn hàng"
    });
  }
};

const getOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;

    const order = await getOrderById(id, userId);

    return res.status(200).json({
      EC: 0,
      EM: "Lấy đơn hàng thành công",
      data: order
    });
  } catch (error) {
    console.log(">>> Error in getOrder:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể lấy đơn hàng"
    });
  }
};

const updateOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp status"
      });
    }

    const validStatuses = ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        EC: 1,
        EM: "Status không hợp lệ"
      });
    }

    const order = await updateOrderStatus(id, status, userId);

    return res.status(200).json({
      EC: 0,
      EM: "Cập nhật đơn hàng thành công",
      data: order
    });
  } catch (error) {
    console.log(">>> Error in updateOrder:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể cập nhật đơn hàng"
    });
  }
};

const getPurchaseCount = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!productId) {
      return res.status(400).json({
        EC: 1,
        EM: "Vui lòng cung cấp productId"
      });
    }

    const count = await getProductPurchaseCount(productId);

    return res.status(200).json({
      EC: 0,
      EM: "Lấy số lượng mua thành công",
      data: count
    });
  } catch (error) {
    console.log(">>> Error in getPurchaseCount:", error);
    return res.status(400).json({
      EC: 1,
      EM: error.message || "Không thể lấy số lượng mua"
    });
  }
};

module.exports = {
  createOrderHandler,
  getOrders,
  getOrder,
  updateOrder,
  getPurchaseCount
};

