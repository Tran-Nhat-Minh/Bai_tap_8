const mongoose = require('mongoose');

const memoryStore = [];

const viewedProductSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, required: true },
  viewedAt: { type: Date, default: Date.now },
  viewCount: { type: Number, default: 1 } // Track how many times user viewed this product
});

// Compound index for user-product with unique constraint
viewedProductSchema.index({ userId: 1, productId: 1 }, { unique: true });

const MongooseViewedProduct = mongoose.model('viewedproduct', viewedProductSchema);

const MemoryViewedProduct = {
  async findOne(query) {
    if (query._id) {
      return memoryStore.find(v => v._id == query._id) || null;
    }
    if (query.userId && query.productId) {
      return memoryStore.find(v => 
        String(v.userId) === String(query.userId) && 
        String(v.productId) === String(query.productId)
      ) || null;
    }
    return memoryStore.find(v => Object.keys(query).every(key => String(v[key]) === String(query[key]))) || null;
  },
  async find(query = {}) {
    let results = [...memoryStore];
    if (query.userId) {
      const userIdStr = String(query.userId);
      results = results.filter(v => String(v.userId) === userIdStr);
    }
    if (query.productId) {
      const productIdStr = String(query.productId);
      results = results.filter(v => String(v.productId) === productIdStr);
    }
    // Sort by viewedAt descending (most recent first)
    results.sort((a, b) => new Date(b.viewedAt) - new Date(a.viewedAt));
    return results;
  },
  async findOneAndUpdate(query, update, options = {}) {
    const existing = await MemoryViewedProduct.findOne(query);
    if (existing) {
      const index = memoryStore.findIndex(v => v._id == existing._id);
      if (index !== -1) {
        memoryStore[index] = { 
          ...memoryStore[index], 
          ...update,
          viewCount: (memoryStore[index].viewCount || 0) + 1,
          viewedAt: new Date()
        };
        return options.new ? memoryStore[index] : existing;
      }
    } else if (options.upsert) {
      // Create new entry
      const newDoc = {
        ...query,
        ...update,
        _id: memoryStore.length + 1,
        viewCount: 1,
        viewedAt: new Date()
      };
      memoryStore.push(newDoc);
      return newDoc;
    }
    return null;
  },
  async create(doc) {
    const existing = await MemoryViewedProduct.findOne({
      userId: doc.userId,
      productId: doc.productId
    });
    if (existing) {
      // Update existing instead of creating duplicate
      return await MemoryViewedProduct.findOneAndUpdate(
        { userId: doc.userId, productId: doc.productId },
        { viewCount: (existing.viewCount || 0) + 1 },
        { new: true, upsert: true }
      );
    }
    const newDoc = { 
      ...doc, 
      _id: memoryStore.length + 1,
      viewCount: doc.viewCount || 1,
      viewedAt: new Date()
    };
    memoryStore.push(newDoc);
    return newDoc;
  },
  async countDocuments(query = {}) {
    let results = [...memoryStore];
    if (query.userId) {
      const userIdStr = String(query.userId);
      results = results.filter(v => String(v.userId) === userIdStr);
    }
    if (query.productId) {
      const productIdStr = String(query.productId);
      results = results.filter(v => String(v.productId) === productIdStr);
    }
    return results.length;
  }
};

const isDbConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

module.exports = {
  findOne: (...args) => (isDbConnected() ? MongooseViewedProduct.findOne(...args) : MemoryViewedProduct.findOne(...args)),
  find: (...args) => (isDbConnected() ? MongooseViewedProduct.find(...args) : MemoryViewedProduct.find(...args)),
  findOneAndUpdate: (...args) => (isDbConnected() ? MongooseViewedProduct.findOneAndUpdate(...args) : MemoryViewedProduct.findOneAndUpdate(...args)),
  create: (...args) => (isDbConnected() ? MongooseViewedProduct.create(...args) : MemoryViewedProduct.create(...args)),
  countDocuments: (...args) => (isDbConnected() ? MongooseViewedProduct.countDocuments(...args) : MemoryViewedProduct.countDocuments(...args)),
};

