const mongoose = require('mongoose');

const memoryStore = [];

const cartItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  selected: { type: Boolean, default: true },
  image: String
}, { _id: true });

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true, unique: true },
  items: [cartItemSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const MongooseCart = mongoose.model('cart', cartSchema);

const MemoryCart = {
  async findOne(query) {
    if (query.userId) {
      const userIdStr = String(query.userId);
      return memoryStore.find(c => String(c.userId) === userIdStr) || null;
    }
    if (query._id) {
      return memoryStore.find(c => c._id == query._id) || null;
    }
    return memoryStore.find(c => Object.keys(query).every(key => String(c[key]) === String(query[key]))) || null;
  },
  async findOneAndUpdate(query, update, options = {}) {
    const cart = await MemoryCart.findOne(query);
    if (cart) {
      const index = memoryStore.findIndex(c => c._id == cart._id);
      if (index !== -1) {
        memoryStore[index] = { 
          ...memoryStore[index], 
          ...update, 
          updatedAt: new Date() 
        };
        if (options.new) {
          return memoryStore[index];
        }
        return cart;
      }
    } else if (options.upsert) {
      // Create new cart if doesn't exist
      const newCart = {
        ...update,
        _id: memoryStore.length + 1,
        userId: query.userId,
        items: update.items || [],
        createdAt: new Date(),
        updatedAt: new Date()
      };
      memoryStore.push(newCart);
      return newCart;
    }
    return null;
  },
  async create(doc) {
    const newDoc = { 
      ...doc, 
      _id: memoryStore.length + 1,
      items: doc.items || [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memoryStore.push(newDoc);
    return newDoc;
  }
};

const isDbConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

module.exports = {
  findOne: (...args) => (isDbConnected() ? MongooseCart.findOne(...args) : MemoryCart.findOne(...args)),
  findOneAndUpdate: (...args) => (isDbConnected() ? MongooseCart.findOneAndUpdate(...args) : MemoryCart.findOneAndUpdate(...args)),
  create: (...args) => (isDbConnected() ? MongooseCart.create(...args) : MemoryCart.create(...args)),
};

