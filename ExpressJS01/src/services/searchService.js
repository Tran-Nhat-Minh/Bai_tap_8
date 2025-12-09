const mongoose = require('mongoose');
const Product = require('../models/product');

// Fuzzy search using Levenshtein distance (simplified)
const levenshteinDistance = (str1, str2) => {
  const matrix = [];
  const len1 = str1.length;
  const len2 = str2.length;

  if (len1 === 0) return len2;
  if (len2 === 0) return len1;

  // Initialize matrix
  for (let i = 0; i <= len1; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= len2; j++) {
    matrix[0][j] = j;
  }

  // Fill matrix
  for (let i = 1; i <= len1; i++) {
    for (let j = 1; j <= len2; j++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,      // deletion
        matrix[i][j - 1] + 1,      // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );
    }
  }

  return matrix[len1][len2];
};

// Calculate similarity score (0-1, where 1 is exact match)
const calculateSimilarity = (str1, str2) => {
  const maxLen = Math.max(str1.length, str2.length);
  if (maxLen === 0) return 1;
  const distance = levenshteinDistance(str1.toLowerCase(), str2.toLowerCase());
  return 1 - (distance / maxLen);
};

// Fuzzy search function
const fuzzySearch = (products, searchTerm, threshold = 0.3) => {
  if (!searchTerm || searchTerm.trim() === '') {
    return products;
  }

  const searchLower = searchTerm.toLowerCase().trim();
  const searchWords = searchLower.split(/\s+/);

  return products.map(product => {
    const name = (product.name || '').toLowerCase();
    const description = (product.description || '').toLowerCase();
    
    // Calculate scores for name and description
    let nameScore = 0;
    let descScore = 0;
    
    // Exact match gets highest score
    if (name.includes(searchLower)) {
      nameScore = 1.0;
    } else if (description.includes(searchLower)) {
      descScore = 0.8;
    } else {
      // Fuzzy matching for each word
      searchWords.forEach(word => {
        const nameSimilarity = calculateSimilarity(name, word);
        const descSimilarity = calculateSimilarity(description, word);
        
        if (nameSimilarity > threshold) {
          nameScore = Math.max(nameScore, nameSimilarity);
        }
        if (descSimilarity > threshold) {
          descScore = Math.max(descScore, descSimilarity * 0.6); // Description weighted less
        }
      });
    }
    
    // Combined score (name weighted more)
    const finalScore = (nameScore * 0.7) + (descScore * 0.3);
    
    return {
      ...product.toObject ? product.toObject() : product,
      _searchScore: finalScore
    };
  })
  .filter(product => product._searchScore > threshold)
  .sort((a, b) => b._searchScore - a._searchScore);
};

// Apply price range filters only (other filters handled in MongoDB query)
const applyPriceFilters = (products, filters) => {
  let filtered = [...products];

  // Filter by price range (needs to be done in memory because promotion affects final price)
  if (filters.minPrice !== undefined && filters.minPrice !== null) {
    const minPrice = parseFloat(filters.minPrice);
    filtered = filtered.filter(p => {
      const finalPrice = p.promotion > 0 
        ? p.price * (1 - p.promotion / 100) 
        : p.price;
      return finalPrice >= minPrice;
    });
  }

  if (filters.maxPrice !== undefined && filters.maxPrice !== null) {
    const maxPrice = parseFloat(filters.maxPrice);
    filtered = filtered.filter(p => {
      const finalPrice = p.promotion > 0 
        ? p.price * (1 - p.promotion / 100) 
        : p.price;
      return finalPrice <= maxPrice;
    });
  }

  return filtered;
};

// Sort products
const sortProducts = (products, sortBy = 'relevance') => {
  const sorted = [...products];

  switch (sortBy) {
    case 'price_asc':
      return sorted.sort((a, b) => {
        const priceA = a.promotion > 0 ? a.price * (1 - a.promotion / 100) : a.price;
        const priceB = b.promotion > 0 ? b.price * (1 - b.promotion / 100) : b.price;
        return priceA - priceB;
      });

    case 'price_desc':
      return sorted.sort((a, b) => {
        const priceA = a.promotion > 0 ? a.price * (1 - a.promotion / 100) : a.price;
        const priceB = b.promotion > 0 ? b.price * (1 - b.promotion / 100) : b.price;
        return priceB - priceA;
      });

    case 'views_desc':
      return sorted.sort((a, b) => (b.views || 0) - (a.views || 0));

    case 'promotion_desc':
      return sorted.sort((a, b) => (b.promotion || 0) - (a.promotion || 0));

    case 'newest':
      return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    case 'oldest':
      return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    case 'relevance':
    default:
      // Keep search score order if available, otherwise by name
      if (sorted[0] && sorted[0]._searchScore !== undefined) {
        return sorted; // Already sorted by search score
      }
      return sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }
};

// Main search service
const searchProductsService = async (searchParams) => {
  try {
    const {
      searchTerm = '',
      categoryId = null,
      minPrice = null,
      maxPrice = null,
      hasPromotion = null,
      minViews = null,
      inStock = null,
      sortBy = 'relevance',
      skip = 0,
      limit = 20
    } = searchParams;

    // Build MongoDB query for filters that can be done at database level
    let query = {};
    
    // Filter by categoryId - Convert to ObjectId if valid
    if (categoryId) {
      if (mongoose.Types.ObjectId.isValid(categoryId)) {
        query.categoryId = new mongoose.Types.ObjectId(categoryId);
      } else {
        query.categoryId = categoryId; // Fallback if it's a string
      }
    }
    
    // Filter by promotion
    if (hasPromotion === true || hasPromotion === 'true') {
      query.promotion = { $gt: 0 };
    }
    
    // Filter by minimum views
    if (minViews !== null && minViews !== undefined) {
      query.views = { $gte: parseInt(minViews) };
    }
    
    // Filter by in stock
    if (inStock === true || inStock === 'true') {
      query.quantity = { $gt: 0 };
    }

    // Get products from database with basic filters applied
    let products = await Product.find(query);

    // Apply fuzzy search if search term provided
    if (searchTerm && searchTerm.trim() !== '') {
      products = fuzzySearch(products, searchTerm);
    }

    // Apply price range filters (must be done in memory because promotion affects final price)
    products = applyPriceFilters(products, {
      minPrice,
      maxPrice
    });

    // Sort products
    products = sortProducts(products, sortBy);

    // Remove search score before pagination
    products = products.map(product => {
      const { _searchScore, ...rest } = product;
      return rest;
    });

    // Pagination
    const total = products.length;
    const start = parseInt(skip);
    const end = start + parseInt(limit);
    const paginatedProducts = products.slice(start, end);

    return {
      products: paginatedProducts,
      total,
      skip: start,
      limit: parseInt(limit),
      hasMore: end < total
    };
  } catch (error) {
    console.log('Search error:', error);
    return null;
  }
};

// Increment product views
const incrementProductViews = async (productId) => {
  try {
    const product = await Product.findOne({ _id: productId });
    if (product) {
      const views = (product.views || 0) + 1;
      await Product.findByIdAndUpdate(productId, { views });
      return views;
    }
    return null;
  } catch (error) {
    console.log('Error incrementing views:', error);
    return null;
  }
};

module.exports = {
  searchProductsService,
  incrementProductViews,
  fuzzySearch,
  applyPriceFilters,
  sortProducts
};