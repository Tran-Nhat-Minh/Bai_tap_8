const mongoose = require('mongoose');

const memoryStore = [];

const categorySchema = new mongoose.Schema({
  name: String,
  description: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const MongooseCategory = mongoose.model('category', categorySchema);

const MemoryCategory = {
  async findOne(query) {
    if (query._id) {
      return memoryStore.find(c => c._id === query._id) || null;
    }
    return memoryStore.find(c => Object.keys(query).every(key => c[key] === query[key])) || null;
  },
  async find(query = {}) {
    return [...memoryStore];
  },
  async create(doc) {
    const newDoc = { 
      ...doc, 
      _id: memoryStore.length + 1,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memoryStore.push(newDoc);
    return newDoc;
  },
  async findByIdAndUpdate(id, update, options) {
    const index = memoryStore.findIndex(c => c._id == id);
    if (index !== -1) {
      memoryStore[index] = { ...memoryStore[index], ...update, updatedAt: new Date() };
      return memoryStore[index];
    }
    return null;
  },
  async findByIdAndDelete(id) {
    const index = memoryStore.findIndex(c => c._id == id);
    if (index !== -1) {
      const deleted = memoryStore.splice(index, 1)[0];
      return deleted;
    }
    return null;
  }
};

const isDbConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

module.exports = {
  findOne: (...args) => (isDbConnected() ? MongooseCategory.findOne(...args) : MemoryCategory.findOne(...args)),
  find: (...args) => (isDbConnected() ? MongooseCategory.find(...args) : MemoryCategory.find(...args)),
  create: (...args) => (isDbConnected() ? MongooseCategory.create(...args) : MemoryCategory.create(...args)),
  findByIdAndUpdate: (...args) => (isDbConnected() ? MongooseCategory.findByIdAndUpdate(...args) : MemoryCategory.findByIdAndUpdate(...args)),
  findByIdAndDelete: (...args) => (isDbConnected() ? MongooseCategory.findByIdAndDelete(...args) : MemoryCategory.findByIdAndDelete(...args)),
};

