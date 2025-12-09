const mongoose = require('mongoose');

const memoryStore = [];

const reviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId }, // Optional: link to order
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, default: '' },
  images: [String], // Array of image URLs
  helpful: { type: Number, default: 0 }, // Number of helpful votes
  verifiedPurchase: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Compound index for user-product uniqueness
reviewSchema.index({ userId: 1, productId: 1 }, { unique: true });

const MongooseReview = mongoose.model('review', reviewSchema);

const MemoryReview = {
  async findOne(query) {
    if (query._id) {
      return memoryStore.find(r => r._id == query._id) || null;
    }
    if (query.userId && query.productId) {
      return memoryStore.find(r => 
        String(r.userId) === String(query.userId) && 
        String(r.productId) === String(query.productId)
      ) || null;
    }
    return memoryStore.find(r => Object.keys(query).every(key => String(r[key]) === String(query[key]))) || null;
  },
  async find(query = {}) {
    let results = [...memoryStore];
    if (query.productId) {
      const productIdStr = String(query.productId);
      results = results.filter(r => String(r.productId) === productIdStr);
    }
    if (query.userId) {
      const userIdStr = String(query.userId);
      results = results.filter(r => String(r.userId) === userIdStr);
    }
    // Sort by createdAt descending (newest first)
    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return results;
  },
  async create(doc) {
    // Check if review already exists for this user-product combination
    const existing = memoryStore.find(r => 
      String(r.userId) === String(doc.userId) && 
      String(r.productId) === String(doc.productId)
    );
    if (existing) {
      throw new Error('Bạn đã đánh giá sản phẩm này rồi');
    }
    const newDoc = { 
      ...doc, 
      _id: memoryStore.length + 1,
      helpful: doc.helpful || 0,
      verifiedPurchase: doc.verifiedPurchase || false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memoryStore.push(newDoc);
    return newDoc;
  },
  async findByIdAndUpdate(id, update, options) {
    const index = memoryStore.findIndex(r => r._id == id);
    if (index !== -1) {
      memoryStore[index] = { ...memoryStore[index], ...update, updatedAt: new Date() };
      return memoryStore[index];
    }
    return null;
  },
  async findByIdAndDelete(id) {
    const index = memoryStore.findIndex(r => r._id == id);
    if (index !== -1) {
      const deleted = memoryStore.splice(index, 1)[0];
      return deleted;
    }
    return null;
  },
  async countDocuments(query = {}) {
    let results = [...memoryStore];
    if (query.productId) {
      const productIdStr = String(query.productId);
      results = results.filter(r => String(r.productId) === productIdStr);
    }
    return results.length;
  }
};

const isDbConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

module.exports = {
  findOne: (...args) => (isDbConnected() ? MongooseReview.findOne(...args) : MemoryReview.findOne(...args)),
  find: (...args) => (isDbConnected() ? MongooseReview.find(...args) : MemoryReview.find(...args)),
  create: (...args) => (isDbConnected() ? MongooseReview.create(...args) : MemoryReview.create(...args)),
  findByIdAndUpdate: (...args) => (isDbConnected() ? MongooseReview.findByIdAndUpdate(...args) : MemoryReview.findByIdAndUpdate(...args)),
  findByIdAndDelete: (...args) => (isDbConnected() ? MongooseReview.findByIdAndDelete(...args) : MemoryReview.findByIdAndDelete(...args)),
  countDocuments: (...args) => (isDbConnected() ? MongooseReview.countDocuments(...args) : MemoryReview.countDocuments(...args)),
};

