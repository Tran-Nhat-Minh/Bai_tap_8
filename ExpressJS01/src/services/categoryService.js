const Category = require('../models/category');
const Product = require('../models/product');

const createCategoryService = async (name, description) => {
  try {
    const category = await Category.create({
      name,
      description: description || ''
    });
    return category;
  } catch (error) {
    console.log(error);
    return null;
  }
};

const getCategoriesService = async () => {
  try {
    const categories = await Category.find({});
    return categories;
  } catch (error) {
    console.log(error);
    return null;
  }
};

const getCategoryByIdService = async (id) => {
  try {
    const category = await Category.findOne({ _id: id });
    return category;
  } catch (error) {
    console.log(error);
    return null;
  }
};

const getCategoryProductsService = async (categoryId, skip = 0, limit = 20) => {
  try {
    const query = { categoryId };
    const products = await Product.find(query);
    
    // Manual pagination for memory store
    const start = parseInt(skip);
    const end = start + parseInt(limit);
    const paginatedProducts = products.slice(start, end);
    
    const total = await Product.countDocuments(query);
    
    return {
      products: paginatedProducts,
      total,
      skip: start,
      limit: parseInt(limit)
    };
  } catch (error) {
    console.log(error);
    return null;
  }
};

const updateCategoryService = async (id, updateData) => {
  try {
    const category = await Category.findByIdAndUpdate(id, updateData, { new: true });
    return category;
  } catch (error) {
    console.log(error);
    return null;
  }
};

const deleteCategoryService = async (id) => {
  try {
    const category = await Category.findByIdAndDelete(id);
    return category;
  } catch (error) {
    console.log(error);
    return null;
  }
};

module.exports = {
  createCategoryService,
  getCategoriesService,
  getCategoryByIdService,
  getCategoryProductsService,
  updateCategoryService,
  deleteCategoryService
};

