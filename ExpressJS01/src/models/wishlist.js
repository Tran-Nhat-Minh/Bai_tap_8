const mongoose = require('mongoose');

const memoryStore = [];

const wishlistSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Compound index for user-product uniqueness
wishlistSchema.index({ userId: 1, productId: 1 }, { unique: true });

const MongooseWishlist = mongoose.model('wishlist', wishlistSchema);

const MemoryWishlist = {
  async findOne(query) {
    if (query._id) {
      return memoryStore.find(w => w._id == query._id) || null;
    }
    if (query.userId && query.productId) {
      return memoryStore.find(w => 
        String(w.userId) === String(query.userId) && 
        String(w.productId) === String(query.productId)
      ) || null;
    }
    return memoryStore.find(w => Object.keys(query).every(key => String(w[key]) === String(query[key]))) || null;
  },
  async find(query = {}) {
    let results = [...memoryStore];
    if (query.userId) {
      const userIdStr = String(query.userId);
      results = results.filter(w => String(w.userId) === userIdStr);
    }
    if (query.productId) {
      const productIdStr = String(query.productId);
      results = results.filter(w => String(w.productId) === productIdStr);
    }
    // Sort by createdAt descending (newest first)
    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return results;
  },
  async create(doc) {
    // Check if already in wishlist
    const existing = memoryStore.find(w => 
      String(w.userId) === String(doc.userId) && 
      String(w.productId) === String(doc.productId)
    );
    if (existing) {
      throw new Error('Sản phẩm đã có trong danh sách yêu thích');
    }
    const newDoc = { 
      ...doc, 
      _id: memoryStore.length + 1,
      createdAt: new Date()
    };
    memoryStore.push(newDoc);
    return newDoc;
  },
  async findByIdAndDelete(id) {
    const index = memoryStore.findIndex(w => w._id == id);
    if (index !== -1) {
      const deleted = memoryStore.splice(index, 1)[0];
      return deleted;
    }
    return null;
  },
  async deleteOne(query) {
    const index = memoryStore.findIndex(w => {
      if (query.userId && query.productId) {
        return String(w.userId) === String(query.userId) && 
               String(w.productId) === String(query.productId);
      }
      return Object.keys(query).every(key => String(w[key]) === String(query[key]));
    });
    if (index !== -1) {
      const deleted = memoryStore.splice(index, 1)[0];
      return { deletedCount: 1, deleted };
    }
    return { deletedCount: 0 };
  },
  async countDocuments(query = {}) {
    let results = [...memoryStore];
    if (query.userId) {
      const userIdStr = String(query.userId);
      results = results.filter(w => String(w.userId) === userIdStr);
    }
    if (query.productId) {
      const productIdStr = String(query.productId);
      results = results.filter(w => String(w.productId) === productIdStr);
    }
    return results.length;
  }
};

const isDbConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

module.exports = {
  findOne: (...args) => (isDbConnected() ? MongooseWishlist.findOne(...args) : MemoryWishlist.findOne(...args)),
  find: (...args) => (isDbConnected() ? MongooseWishlist.find(...args) : MemoryWishlist.find(...args)),
  create: (...args) => (isDbConnected() ? MongooseWishlist.create(...args) : MemoryWishlist.create(...args)),
  findByIdAndDelete: (...args) => (isDbConnected() ? MongooseWishlist.findByIdAndDelete(...args) : MemoryWishlist.findByIdAndDelete(...args)),
  deleteOne: (...args) => (isDbConnected() ? MongooseWishlist.deleteOne(...args) : MemoryWishlist.deleteOne(...args)),
  countDocuments: (...args) => (isDbConnected() ? MongooseWishlist.countDocuments(...args) : MemoryWishlist.countDocuments(...args)),
};

