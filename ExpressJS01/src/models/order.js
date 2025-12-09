const mongoose = require('mongoose');

const memoryStore = [];

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  image: String
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'],
    default: 'pending'
  },
  shippingAddress: {
    name: String,
    phone: String,
    address: String,
    email: String
  },
  paymentMethod: { type: String, default: 'cod' }, // cod, bank_transfer, etc
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const MongooseOrder = mongoose.model('order', orderSchema);

const MemoryOrder = {
  async findOne(query) {
    if (query._id) {
      return memoryStore.find(o => o._id == query._id) || null;
    }
    return memoryStore.find(o => Object.keys(query).every(key => String(o[key]) === String(query[key]))) || null;
  },
  async find(query = {}) {
    let results = [...memoryStore];
    if (query.userId) {
      const userIdStr = String(query.userId);
      results = results.filter(o => String(o.userId) === userIdStr);
    }
    if (query.status) {
      results = results.filter(o => o.status === query.status);
    }
    return results;
  },
  async create(doc) {
    const newDoc = { 
      ...doc, 
      _id: memoryStore.length + 1,
      status: doc.status || 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memoryStore.push(newDoc);
    return newDoc;
  },
  async findByIdAndUpdate(id, update, options) {
    const index = memoryStore.findIndex(o => o._id == id);
    if (index !== -1) {
      memoryStore[index] = { ...memoryStore[index], ...update, updatedAt: new Date() };
      return memoryStore[index];
    }
    return null;
  },
  async countDocuments(query = {}) {
    let results = [...memoryStore];
    if (query.productId) {
      const productIdStr = String(query.productId);
      results = results.filter(o => 
        o.items.some(item => String(item.productId) === productIdStr)
      );
    }
    if (query.userId) {
      const userIdStr = String(query.userId);
      results = results.filter(o => String(o.userId) === userIdStr);
    }
    return results.length;
  }
};

const isDbConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

module.exports = {
  findOne: (...args) => (isDbConnected() ? MongooseOrder.findOne(...args) : MemoryOrder.findOne(...args)),
  find: (...args) => (isDbConnected() ? MongooseOrder.find(...args) : MemoryOrder.find(...args)),
  create: (...args) => (isDbConnected() ? MongooseOrder.create(...args) : MemoryOrder.create(...args)),
  findByIdAndUpdate: (...args) => (isDbConnected() ? MongooseOrder.findByIdAndUpdate(...args) : MemoryOrder.findByIdAndUpdate(...args)),
  countDocuments: (...args) => (isDbConnected() ? MongooseOrder.countDocuments(...args) : MemoryOrder.countDocuments(...args)),
};

