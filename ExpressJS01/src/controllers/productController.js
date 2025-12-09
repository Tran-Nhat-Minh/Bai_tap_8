const {
  createProductService,
  getProductsService,
  getProductByIdService,
  updateProductService,
  deleteProductService,
  incrementViewsService
} = require('../services/productService');
const { searchProductsService, incrementProductViews } = require('../services/searchService');
const { getProductRating } = require('../services/reviewService');
const { getProductPurchaseCount } = require('../services/orderService');
const { getProductViewCount } = require('../services/viewedProductService');

const createProduct = async (req, res) => {
  try {
    const { name, description, price, quantity, categoryId, image, promotion, views } = req.body;

    const product = await createProductService(name, description, price, quantity, categoryId, image, promotion, views);

    if (!product) {
      return res.status(400).json({
        EC: 1,
        EM: "Không thể tạo sản phẩm"
      });
    }

    return res.status(201).json({
      EC: 0,
      EM: "Tạo sản phẩm thành công",
      data: product
    });
  } catch (error) {
    console.log(">>> Error in createProduct:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

const getProducts = async (req, res) => {
  try {
    const skip = parseInt(req.query.skip) || 0;
    const limit = parseInt(req.query.limit) || 20;
    const categoryId = req.query.categoryId || null;

    const result = await getProductsService(skip, limit, categoryId);

    if (!result) {
      return res.status(400).json({
        EC: 1,
        EM: "Không thể lấy danh sách sản phẩm"
      });
    }

    return res.status(200).json({
      EC: 0,
      EM: "Lấy danh sách sản phẩm thành công",
      data: result.products,
      pagination: {
        total: result.total,
        skip: result.skip,
        limit: result.limit,
        hasMore: result.skip + result.limit < result.total
      }
    });
  } catch (error) {
    console.log(">>> Error in getProducts:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const incrementViews = req.query.incrementViews === 'true';

    const product = await getProductByIdService(id);

    if (!product) {
      return res.status(404).json({
        EC: 1,
        EM: "Không tìm thấy sản phẩm"
      });
    }

    // Increment views if requested
    if (incrementViews) {
      await incrementViewsService(id);
      product.views = (product.views || 0) + 1;
    }

    // Get additional stats
    const [rating, purchaseCount, viewCount] = await Promise.all([
      getProductRating(id),
      getProductPurchaseCount(id),
      getProductViewCount(id)
    ]);

    // Add stats to product
    const productData = product.toObject ? product.toObject() : product;
    productData.rating = rating;
    productData.purchaseCount = purchaseCount;
    productData.viewCount = viewCount;

    return res.status(200).json({
      EC: 0,
      EM: "Lấy thông tin sản phẩm thành công",
      data: productData
    });
  } catch (error) {
    console.log(">>> Error in getProductById:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

const searchProducts = async (req, res) => {
  try {
    const searchParams = {
      searchTerm: req.query.q || req.query.searchTerm || '',
      categoryId: req.query.categoryId || null,
      minPrice: req.query.minPrice || null,
      maxPrice: req.query.maxPrice || null,
      hasPromotion: req.query.hasPromotion || null,
      minViews: req.query.minViews || null,
      inStock: req.query.inStock || null,
      sortBy: req.query.sortBy || 'relevance',
      skip: parseInt(req.query.skip) || 0,
      limit: parseInt(req.query.limit) || 20
    };

    const result = await searchProductsService(searchParams);

    if (!result) {
      return res.status(400).json({
        EC: 1,
        EM: "Không thể tìm kiếm sản phẩm"
      });
    }

    return res.status(200).json({
      EC: 0,
      EM: "Tìm kiếm sản phẩm thành công",
      data: result.products,
      pagination: {
        total: result.total,
        skip: result.skip,
        limit: result.limit,
        hasMore: result.hasMore
      },
      filters: {
        searchTerm: searchParams.searchTerm,
        categoryId: searchParams.categoryId,
        minPrice: searchParams.minPrice,
        maxPrice: searchParams.maxPrice,
        hasPromotion: searchParams.hasPromotion,
        minViews: searchParams.minViews,
        inStock: searchParams.inStock,
        sortBy: searchParams.sortBy
      }
    });
  } catch (error) {
    console.log(">>> Error in searchProducts:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const product = await updateProductService(id, updateData);

    if (!product) {
      return res.status(404).json({
        EC: 1,
        EM: "Không tìm thấy sản phẩm"
      });
    }

    return res.status(200).json({
      EC: 0,
      EM: "Cập nhật sản phẩm thành công",
      data: product
    });
  } catch (error) {
    console.log(">>> Error in updateProduct:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await deleteProductService(id);

    if (!product) {
      return res.status(404).json({
        EC: 1,
        EM: "Không tìm thấy sản phẩm"
      });
    }

    return res.status(200).json({
      EC: 0,
      EM: "Xóa sản phẩm thành công",
      data: product
    });
  } catch (error) {
    console.log(">>> Error in deleteProduct:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  searchProducts
};

