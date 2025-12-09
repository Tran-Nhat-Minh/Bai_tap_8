const mongoose = require('mongoose');

const memoryStore = [];

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
});

const MongooseUser = mongoose.model('user', userSchema);

const MemoryUser = {
  async findOne(query) {
    if (query.email) {
      return memoryStore.find(u => u.email === query.email) || null;
    }
    if (query._id) {
      return memoryStore.find(u => u._id == query._id) || null;
    }
    return memoryStore.find(u => Object.keys(query).every(key => u[key] === query[key])) || null;
  },
  async create(doc) {
    const newDoc = { ...doc, _id: memoryStore.length + 1 };
    memoryStore.push(newDoc);
    return newDoc;
  },
  async findByIdAndUpdate(id, update, options) {
    const index = memoryStore.findIndex(u => u._id == id);
    if (index !== -1) {
      memoryStore[index] = { ...memoryStore[index], ...update };
      return memoryStore[index];
    }
    return null;
  },
  find() {
    return {
      select(sel) {
        if (sel === "-password") {
          return memoryStore.map(({ password, ...rest }) => rest);
        }
        return memoryStore;
      }
    }
  }
};

const isDbConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

module.exports = {
  findOne: (...args) => (isDbConnected() ? MongooseUser.findOne(...args) : MemoryUser.findOne(...args)),
  create: (...args) => (isDbConnected() ? MongooseUser.create(...args) : MemoryUser.create(...args)),
  find: (...args) => (isDbConnected() ? MongooseUser.find(...args) : MemoryUser.find(...args)),
  findByIdAndUpdate: (...args) => (isDbConnected() ? MongooseUser.findByIdAndUpdate(...args) : MemoryUser.findByIdAndUpdate(...args)),
};