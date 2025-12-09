import axios from './axios.customize';

// Auth APIs
const createUserApi = (name, email, password) => {
  const URL_API = "/v1/api/register";
  const data = {
    name, email, password
  }
  return axios.post(URL_API, data)
}

const loginApi = (email, password) => {
  const URL_API = "/v1/api/login";
  const data = {
    email, password
  }
  return axios.post(URL_API, data)
}

const getUserApi = () => {
  const URL_API = "/v1/api/user";
  return axios.get(URL_API)
}

const getAccountApi = () => {
  const URL_API = "/v1/api/account";
  return axios.get(URL_API)
}

const updateUserProfileApi = (data) => {
  const URL_API = "/v1/api/user/profile";
  return axios.put(URL_API, data)
}

// Product APIs
const getProductsApi = (skip = 0, limit = 20, categoryId = null) => {
  let URL_API = `/v1/api/products?skip=${skip}&limit=${limit}`;
  if (categoryId) {
    URL_API += `&categoryId=${categoryId}`;
  }
  return axios.get(URL_API)
}

const getProductByIdApi = (id) => {
  const URL_API = `/v1/api/products/${id}`;
  return axios.get(URL_API)
}

const createProductApi = (data) => {
  const URL_API = "/v1/api/products";
  return axios.post(URL_API, data)
}

const updateProductApi = (id, data) => {
  const URL_API = `/v1/api/products/${id}`;
  return axios.put(URL_API, data)
}

const deleteProductApi = (id) => {
  const URL_API = `/v1/api/products/${id}`;
  return axios.delete(URL_API)
}

const searchProductsApi = (params) => {
  const URL_API = "/v1/api/products/search";
  return axios.get(URL_API, { params })
}

// Category APIs
const getCategoriesApi = () => {
  const URL_API = "/v1/api/categories";
  return axios.get(URL_API)
}

const getCategoryByIdApi = (id) => {
  const URL_API = `/v1/api/categories/${id}`;
  return axios.get(URL_API)
}

const getCategoryProductsApi = (id, skip = 0, limit = 20) => {
  const URL_API = `/v1/api/categories/${id}/products?skip=${skip}&limit=${limit}`;
  return axios.get(URL_API)
}

const createCategoryApi = (data) => {
  const URL_API = "/v1/api/categories";
  return axios.post(URL_API, data)
}

const updateCategoryApi = (id, data) => {
  const URL_API = `/v1/api/categories/${id}`;
  return axios.put(URL_API, data)
}

const deleteCategoryApi = (id) => {
  const URL_API = `/v1/api/categories/${id}`;
  return axios.delete(URL_API)
}

// Wishlist APIs
const addToWishlistApi = (productId) => {
  const URL_API = "/v1/api/wishlist";
  return axios.post(URL_API, { productId })
}

const removeFromWishlistApi = (productId) => {
  const URL_API = `/v1/api/wishlist/${productId}`;
  return axios.delete(URL_API)
}

const getWishlistApi = () => {
  const URL_API = "/v1/api/wishlist";
  return axios.get(URL_API)
}

const checkWishlistApi = (productId) => {
  const URL_API = `/v1/api/wishlist/check/${productId}`;
  return axios.get(URL_API)
}

// Review APIs
const addReviewApi = (productId, rating, comment, images = [], orderId = null) => {
  const URL_API = "/v1/api/reviews";
  return axios.post(URL_API, { productId, rating, comment, images, orderId })
}

const updateReviewApi = (id, rating, comment, images = []) => {
  const URL_API = `/v1/api/reviews/${id}`;
  return axios.put(URL_API, { rating, comment, images })
}

const deleteReviewApi = (id) => {
  const URL_API = `/v1/api/reviews/${id}`;
  return axios.delete(URL_API)
}

const getProductReviewsApi = (productId, skip = 0, limit = 20) => {
  const URL_API = `/v1/api/products/${productId}/reviews?skip=${skip}&limit=${limit}`;
  return axios.get(URL_API)
}

const getProductRatingApi = (productId) => {
  const URL_API = `/v1/api/products/${productId}/rating`;
  return axios.get(URL_API)
}

const getUserReviewsApi = () => {
  const URL_API = "/v1/api/reviews/user";
  return axios.get(URL_API)
}

// Order APIs
const createOrderApi = (items, shippingAddress, paymentMethod = 'cod') => {
  const URL_API = "/v1/api/orders";
  return axios.post(URL_API, { items, shippingAddress, paymentMethod })
}

const getOrdersApi = () => {
  const URL_API = "/v1/api/orders";
  return axios.get(URL_API)
}

const getOrderApi = (id) => {
  const URL_API = `/v1/api/orders/${id}`;
  return axios.get(URL_API)
}

const updateOrderStatusApi = (id, status) => {
  const URL_API = `/v1/api/orders/${id}/status`;
  return axios.put(URL_API, { status })
}

const getProductPurchaseCountApi = (productId) => {
  const URL_API = `/v1/api/products/${productId}/purchase-count`;
  return axios.get(URL_API)
}

// Viewed Products APIs
const addViewedProductApi = (productId) => {
  const URL_API = "/v1/api/viewed-products";
  return axios.post(URL_API, { productId })
}

const getViewedProductsApi = (limit = 20) => {
  const URL_API = `/v1/api/viewed-products?limit=${limit}`;
  return axios.get(URL_API)
}

const getSimilarProductsApi = (productId, limit = 10) => {
  const URL_API = `/v1/api/products/${productId}/similar?limit=${limit}`;
  return axios.get(URL_API)
}

const getProductViewCountApi = (productId) => {
  const URL_API = `/v1/api/products/${productId}/view-count`;
  return axios.get(URL_API)
}

export {
  createUserApi, loginApi, getUserApi, getAccountApi, updateUserProfileApi,
  getProductsApi, getProductByIdApi, createProductApi, updateProductApi, deleteProductApi, searchProductsApi,
  getCategoriesApi, getCategoryByIdApi, getCategoryProductsApi, createCategoryApi, updateCategoryApi, deleteCategoryApi,
  addToWishlistApi, removeFromWishlistApi, getWishlistApi, checkWishlistApi,
  addReviewApi, updateReviewApi, deleteReviewApi, getProductReviewsApi, getProductRatingApi, getUserReviewsApi,
  createOrderApi, getOrdersApi, getOrderApi, updateOrderStatusApi, getProductPurchaseCountApi,
  addViewedProductApi, getViewedProductsApi, getSimilarProductsApi, getProductViewCountApi
}