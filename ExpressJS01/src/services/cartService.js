const Product = require('../models/product');
const Cart = require('../models/cart');
const mongoose = require('mongoose');

const getUserCart = async (userId) => {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    // Create new cart if doesn't exist
    cart = await Cart.create({
      userId: userId,
      items: []
    });
  }
  return cart;
};

const toCartResponse = (cart) => {
  const items = (cart.items || []).map((item, index) => ({
    id: item._id ? String(item._id) : `item-${index}-${item.productId}`,
    productId: String(item.productId),
    name: item.name || 'Sản phẩm',
    price: item.price || 0,
    quantity: item.quantity || 1,
    selected: item.selected !== false,
    image: item.image || ''
  }));
  
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  
  return {
    items,
    totalQuantity,
    totalAmount
  };
};

const addToCart = async (userId, productId, quantity = 1) => {
  const product = await Product.findOne({ _id: productId });
  if (!product) {
    throw new Error('Sản phẩm không tồn tại');
  }

  const cart = await getUserCart(userId);
  
  // Check if product already in cart
  const existingIndex = cart.items.findIndex(
    (i) => String(i.productId) === String(productId)
  );

  if (existingIndex !== -1) {
    // Update quantity
    cart.items[existingIndex].quantity += quantity;
  } else {
    // Add new item
    cart.items.push({
      productId: productId,
      name: product.name || 'Sản phẩm',
      price: product.price || 0,
      quantity: quantity || 1,
      selected: true,
      image: product.image || ''
    });
  }

  // Save to database
  await Cart.findOneAndUpdate(
    { userId },
    { 
      items: cart.items,
      updatedAt: new Date()
    },
    { upsert: true, new: true }
  );

  const updatedCart = await getUserCart(userId);
  return toCartResponse(updatedCart);
};

const updateCartItem = async (userId, id, quantity) => {
  const cart = await getUserCart(userId);
  
  // Find item by id (could be MongoDB _id or generated id)
  let itemIndex = -1;
  cart.items.forEach((item, index) => {
    const itemId = item._id ? String(item._id) : `item-${index}-${item.productId}`;
    if (itemId === id) {
      itemIndex = index;
    }
  });

  if (itemIndex === -1) {
    throw new Error('Sản phẩm không tồn tại trong giỏ hàng');
  }

  cart.items[itemIndex].quantity = Math.max(1, quantity);
  
  await Cart.findOneAndUpdate(
    { userId },
    { 
      items: cart.items,
      updatedAt: new Date()
    },
    { upsert: true, new: true }
  );

  const updatedCart = await getUserCart(userId);
  return toCartResponse(updatedCart);
};

const removeCartItem = async (userId, id) => {
  const cart = await getUserCart(userId);
  
  // Filter out the item by matching ID
  cart.items = cart.items.filter((item, index) => {
    const itemId = item._id ? String(item._id) : `item-${index}-${item.productId}`;
    return itemId !== id;
  });
  
  await Cart.findOneAndUpdate(
    { userId },
    { 
      items: cart.items,
      updatedAt: new Date()
    },
    { upsert: true, new: true }
  );

  const updatedCart = await getUserCart(userId);
  return toCartResponse(updatedCart);
};

const selectCartItems = async (userId, ids, selected = true) => {
  const cart = await getUserCart(userId);
  const idSet = new Set(ids);
  
  cart.items = cart.items.map((item, index) => {
    const itemId = item._id ? String(item._id) : `item-${index}-${item.productId}`;
    return idSet.has(itemId) ? { ...item, selected } : item;
  });
  
  await Cart.findOneAndUpdate(
    { userId },
    { 
      items: cart.items,
      updatedAt: new Date()
    },
    { upsert: true, new: true }
  );

  const updatedCart = await getUserCart(userId);
  return toCartResponse(updatedCart);
};

const getCart = async (userId) => {
  const cart = await getUserCart(userId);
  return toCartResponse(cart);
};

const checkoutCart = async (userId, ids = null) => {
  const cart = await getUserCart(userId);
  
  // Get selected items
  const selectedItems = (ids && ids.length > 0)
    ? cart.items.filter((item, index) => {
        const itemId = item._id ? String(item._id) : `item-${index}-${item.productId}`;
        return ids.includes(itemId);
      })
    : cart.items.filter((item) => item.selected !== false);

  const paidTotal = selectedItems.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
  const itemCount = selectedItems.length;

  // Remove selected items from cart
  const selectedSet = new Set();
  cart.items.forEach((item, index) => {
    const itemId = item._id ? String(item._id) : `item-${index}-${item.productId}`;
    if (ids && ids.length > 0) {
      if (ids.includes(itemId)) {
        selectedSet.add(itemId);
      }
    } else if (item.selected !== false) {
      selectedSet.add(itemId);
    }
  });
  
  cart.items = cart.items.filter((item, index) => {
    const itemId = item._id ? String(item._id) : `item-${index}-${item.productId}`;
    return !selectedSet.has(itemId);
  });
  
  await Cart.findOneAndUpdate(
    { userId },
    { 
      items: cart.items,
      updatedAt: new Date()
    },
    { upsert: true, new: true }
  );

  const updatedCart = await getUserCart(userId);
  
  return {
    success: true,
    message: "Thanh toán thành công",
    paidTotal,
    itemCount,
    cart: toCartResponse(updatedCart)
  };
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  selectCartItems,
  checkoutCart
};
