const mongoose = require('mongoose');

const memoryStore = [];

const productSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  quantity: Number,
  categoryId: mongoose.Schema.Types.ObjectId,
  image: String,
  views: { type: Number, default: 0 },
  promotion: { type: Number, default: 0 }, // Discount percentage (0-100)
  originalPrice: Number, // Original price before promotion
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const MongooseProduct = mongoose.model('product', productSchema);

const MemoryProduct = {
  async findOne(query) {
    if (query._id) {
      return memoryStore.find(p => p._id === query._id) || null;
    }
    return memoryStore.find(p => Object.keys(query).every(key => p[key] === query[key])) || null;
  },
  async find(query = {}) {
    let results = [...memoryStore];
    if (query.categoryId) {
      // Convert both to string for comparison to handle type mismatches
      const categoryIdStr = String(query.categoryId);
      results = results.filter(p => String(p.categoryId) === categoryIdStr);
    }
    return results;
  },
  async create(doc) {
    const newDoc = { 
      ...doc, 
      _id: memoryStore.length + 1,
      views: doc.views !== undefined ? doc.views : 0,
      promotion: doc.promotion !== undefined ? doc.promotion : 0,
      originalPrice: doc.originalPrice !== undefined ? doc.originalPrice : (doc.price || 0),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memoryStore.push(newDoc);
    return newDoc;
  },
  async findByIdAndUpdate(id, update, options) {
    const index = memoryStore.findIndex(p => p._id == id);
    if (index !== -1) {
      memoryStore[index] = { ...memoryStore[index], ...update, updatedAt: new Date() };
      return memoryStore[index];
    }
    return null;
  },
  async findByIdAndDelete(id) {
    const index = memoryStore.findIndex(p => p._id == id);
    if (index !== -1) {
      const deleted = memoryStore.splice(index, 1)[0];
      return deleted;
    }
    return null;
  },
  async countDocuments(query = {}) {
    if (query.categoryId) {
      const categoryIdStr = String(query.categoryId);
      return memoryStore.filter(p => String(p.categoryId) === categoryIdStr).length;
    }
    return memoryStore.length;
  }
};

const isDbConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

module.exports = {
  findOne: (...args) => (isDbConnected() ? MongooseProduct.findOne(...args) : MemoryProduct.findOne(...args)),
  find: (...args) => (isDbConnected() ? MongooseProduct.find(...args) : MemoryProduct.find(...args)),
  create: (...args) => (isDbConnected() ? MongooseProduct.create(...args) : MemoryProduct.create(...args)),
  findByIdAndUpdate: (...args) => (isDbConnected() ? MongooseProduct.findByIdAndUpdate(...args) : MemoryProduct.findByIdAndUpdate(...args)),
  findByIdAndDelete: (...args) => (isDbConnected() ? MongooseProduct.findByIdAndDelete(...args) : MemoryProduct.findByIdAndDelete(...args)),
  countDocuments: (...args) => (isDbConnected() ? MongooseProduct.countDocuments(...args) : MemoryProduct.countDocuments(...args)),
};

