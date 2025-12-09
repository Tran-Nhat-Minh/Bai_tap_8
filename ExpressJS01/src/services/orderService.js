const Order = require('../models/order');
const Product = require('../models/product');

const createOrder = async (userId, items, shippingAddress, paymentMethod = 'cod') => {
  try {
    // Validate products and calculate total
    let totalAmount = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = await Product.findOne({ _id: item.productId });
      if (!product) {
        throw new Error(`Sản phẩm ${item.productId} không tồn tại`);
      }

      if (product.quantity < item.quantity) {
        throw new Error(`Sản phẩm ${product.name} không đủ số lượng`);
      }

      const itemTotal = (product.price || 0) * item.quantity;
      totalAmount += itemTotal;

      validatedItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image || ''
      });
    }

    const order = await Order.create({
      userId,
      items: validatedItems,
      totalAmount,
      shippingAddress,
      paymentMethod,
      status: 'pending'
    });

    // Update product quantities (reduce stock)
    for (const item of validatedItems) {
      const product = await Product.findOne({ _id: item.productId });
      if (product) {
        await Product.findByIdAndUpdate(item.productId, {
          quantity: (product.quantity || 0) - item.quantity
        });
      }
    }

    return order;
  } catch (error) {
    console.log('Create order error:', error);
    throw error;
  }
};

const getUserOrders = async (userId) => {
  try {
    const orders = await Order.find({ userId });
    return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    console.log('Get user orders error:', error);
    throw error;
  }
};

const getOrderById = async (orderId, userId) => {
  try {
    const order = await Order.findOne({ _id: orderId });
    if (!order) {
      throw new Error('Đơn hàng không tồn tại');
    }

    // Check if user owns this order
    if (String(order.userId) !== String(userId)) {
      throw new Error('Bạn không có quyền xem đơn hàng này');
    }

    return order;
  } catch (error) {
    console.log('Get order error:', error);
    throw error;
  }
};

const updateOrderStatus = async (orderId, status, userId = null) => {
  try {
    const order = await Order.findOne({ _id: orderId });
    if (!order) {
      throw new Error('Đơn hàng không tồn tại');
    }

    // If userId provided, check ownership
    if (userId && String(order.userId) !== String(userId)) {
      throw new Error('Bạn không có quyền cập nhật đơn hàng này');
    }

    const updated = await Order.findByIdAndUpdate(orderId, { status }, { new: true });
    return updated;
  } catch (error) {
    console.log('Update order status error:', error);
    throw error;
  }
};

const getProductPurchaseCount = async (productId) => {
  try {
    // Count orders that contain this product
    const orders = await Order.find({});
    let purchaseCount = 0;
    let uniqueBuyers = new Set();

    orders.forEach(order => {
      const hasProduct = order.items.some(item => String(item.productId) === String(productId));
      if (hasProduct) {
        purchaseCount += order.items.find(item => String(item.productId) === String(productId)).quantity;
        uniqueBuyers.add(String(order.userId));
      }
    });

    return {
      totalPurchased: purchaseCount,
      uniqueBuyers: uniqueBuyers.size
    };
  } catch (error) {
    console.log('Get product purchase count error:', error);
    return { totalPurchased: 0, uniqueBuyers: 0 };
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrderStatus,
  getProductPurchaseCount
};

