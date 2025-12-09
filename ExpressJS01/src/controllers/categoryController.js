const {
  createCategoryService,
  getCategoriesService,
  getCategoryByIdService,
  getCategoryProductsService,
  updateCategoryService,
  deleteCategoryService
} = require('../services/categoryService');

const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    const category = await createCategoryService(name, description);

    if (!category) {
      return res.status(400).json({
        EC: 1,
        EM: "Không thể tạo danh mục"
      });
    }

    return res.status(201).json({
      EC: 0,
      EM: "Tạo danh mục thành công",
      data: category
    });
  } catch (error) {
    console.log(">>> Error in createCategory:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

const getCategories = async (req, res) => {
  try {
    const categories = await getCategoriesService();

    if (!categories) {
      return res.status(400).json({
        EC: 1,
        EM: "Không thể lấy danh sách danh mục"
      });
    }

    return res.status(200).json({
      EC: 0,
      EM: "Lấy danh sách danh mục thành công",
      data: categories
    });
  } catch (error) {
    console.log(">>> Error in getCategories:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await getCategoryByIdService(id);

    if (!category) {
      return res.status(404).json({
        EC: 1,
        EM: "Không tìm thấy danh mục"
      });
    }

    return res.status(200).json({
      EC: 0,
      EM: "Lấy thông tin danh mục thành công",
      data: category
    });
  } catch (error) {
    console.log(">>> Error in getCategoryById:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

const getCategoryProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const skip = parseInt(req.query.skip) || 0;
    const limit = parseInt(req.query.limit) || 20;

    const result = await getCategoryProductsService(id, skip, limit);

    if (!result) {
      return res.status(400).json({
        EC: 1,
        EM: "Không thể lấy danh sách sản phẩm"
      });
    }

    return res.status(200).json({
      EC: 0,
      EM: "Lấy danh sách sản phẩm theo danh mục thành công",
      data: result.products,
      pagination: {
        total: result.total,
        skip: result.skip,
        limit: result.limit,
        hasMore: result.skip + result.limit < result.total
      }
    });
  } catch (error) {
    console.log(">>> Error in getCategoryProducts:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const category = await updateCategoryService(id, updateData);

    if (!category) {
      return res.status(404).json({
        EC: 1,
        EM: "Không tìm thấy danh mục"
      });
    }

    return res.status(200).json({
      EC: 0,
      EM: "Cập nhật danh mục thành công",
      data: category
    });
  } catch (error) {
    console.log(">>> Error in updateCategory:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await deleteCategoryService(id);

    if (!category) {
      return res.status(404).json({
        EC: 1,
        EM: "Không tìm thấy danh mục"
      });
    }

    return res.status(200).json({
      EC: 0,
      EM: "Xóa danh mục thành công",
      data: category
    });
  } catch (error) {
    console.log(">>> Error in deleteCategory:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

module.exports = {
  createCategory,
  getCategories,
  getCategoryById,
  getCategoryProducts,
  updateCategory,
  deleteCategory
};

