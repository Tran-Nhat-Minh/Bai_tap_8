const Category = require('../models/category');
const Product = require('../models/product');

const seedData = async (req, res) => {
  try {
    // Only allow in development or with special secret key
    const isDevelopment = process.env.NODE_ENV !== 'production';
    const secretKey = req.body.secretKey;
    
    if (!isDevelopment && secretKey !== process.env.SEED_SECRET_KEY) {
      return res.status(403).json({
        EC: 403,
        EM: "Không có quyền seed dữ liệu"
      });
    }

    const results = {
      categories: { created: 0, skipped: 0 },
      products: { created: 0, skipped: 0 }
    };

    // Create Categories
    const categories = [
      { name: 'Điện thoại', description: 'Smartphone và điện thoại di động' },
      { name: 'Laptop', description: 'Máy tính xách tay và laptop' },
      { name: 'Tai nghe', description: 'Tai nghe không dây và có dây' },
      { name: 'Đồng hồ', description: 'Đồng hồ thông minh và đồng hồ thời trang' },
      { name: 'Máy ảnh', description: 'Máy ảnh DSLR và mirrorless' },
      { name: 'Tablet', description: 'Máy tính bảng' }
    ];

    const createdCategories = [];
    for (const cat of categories) {
      const existing = await Category.findOne({ name: cat.name });
      if (!existing) {
        const category = await Category.create(cat);
        createdCategories.push(category);
        results.categories.created++;
      } else {
        createdCategories.push(existing);
        results.categories.skipped++;
      }
    }

    // Create a mapping from JSON categoryId (1-6) to actual category _id
    const categoryMap = {};
    createdCategories.forEach((cat, index) => {
      categoryMap[index + 1] = cat._id; // Map 1->first category, 2->second, etc.
    });

    // Create Products
    const products = [
      // Điện thoại
      {
        name: 'iPhone 15 Pro Max',
        description: 'iPhone 15 Pro Max 256GB, màn hình 6.7 inch, chip A17 Pro, camera 48MP',
        price: 29990000,
        quantity: 50,
        categoryId: createdCategories[0]._id,
        image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400',
        promotion: 5,
        views: 1250
      },
      {
        name: 'Samsung Galaxy S24 Ultra',
        description: 'Samsung Galaxy S24 Ultra 512GB, màn hình Dynamic AMOLED 2X, S Pen',
        price: 27990000,
        quantity: 30,
        categoryId: createdCategories[0]._id,
        image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400',
        promotion: 10,
        views: 980
      },
      {
        name: 'Xiaomi 14 Pro',
        description: 'Xiaomi 14 Pro 256GB, Snapdragon 8 Gen 3, camera Leica',
        price: 19990000,
        quantity: 75,
        categoryId: createdCategories[0]._id,
        image: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=400',
        promotion: 0,
        views: 650
      },
      {
        name: 'OPPO Find X7',
        description: 'OPPO Find X7 256GB, camera Hasselblad, sạc nhanh 100W',
        price: 18990000,
        quantity: 40,
        categoryId: createdCategories[0]._id,
        image: 'https://images.unsplash.com/photo-1601972602237-8c79241e468b?w=400',
        promotion: 8,
        views: 420
      },
      
      // Laptop
      {
        name: 'MacBook Pro M3',
        description: 'MacBook Pro 14 inch M3, 16GB RAM, 512GB SSD',
        price: 49990000,
        quantity: 25,
        categoryId: createdCategories[1]._id,
        image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=400',
        promotion: 0,
        views: 2100
      },
      {
        name: 'Dell XPS 15',
        description: 'Dell XPS 15 OLED, Intel Core i7, 16GB RAM, 1TB SSD',
        price: 42990000,
        quantity: 20,
        categoryId: createdCategories[1]._id,
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
        promotion: 12,
        views: 1500
      },
      {
        name: 'ASUS ROG Strix G16',
        description: 'ASUS ROG Strix G16, RTX 4060, Intel i7, 16GB RAM',
        price: 32990000,
        quantity: 15,
        categoryId: createdCategories[1]._id,
        image: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=400',
        promotion: 15,
        views: 1800
      },
      {
        name: 'Lenovo ThinkPad X1 Carbon',
        description: 'Lenovo ThinkPad X1 Carbon Gen 11, Intel i7, 16GB RAM, 512GB SSD',
        price: 38990000,
        quantity: 18,
        categoryId: createdCategories[1]._id,
        image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400',
        promotion: 0,
        views: 950
      },
      
      // Tai nghe
      {
        name: 'AirPods Pro 2',
        description: 'Apple AirPods Pro 2, chống ồn chủ động, MagSafe',
        price: 6990000,
        quantity: 100,
        categoryId: createdCategories[2]._id,
        image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=400',
        promotion: 5,
        views: 3200
      },
      {
        name: 'Sony WH-1000XM5',
        description: 'Sony WH-1000XM5, chống ồn tốt nhất, pin 30 giờ',
        price: 8990000,
        quantity: 60,
        categoryId: createdCategories[2]._id,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
        promotion: 10,
        views: 2800
      },
      {
        name: 'Samsung Galaxy Buds2 Pro',
        description: 'Samsung Galaxy Buds2 Pro, chống ồn, âm thanh 360',
        price: 4990000,
        quantity: 80,
        categoryId: createdCategories[2]._id,
        image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=400',
        promotion: 0,
        views: 1100
      },
      
      // Đồng hồ
      {
        name: 'Apple Watch Series 9',
        description: 'Apple Watch Series 9 45mm, GPS, màn hình Always-On',
        price: 10990000,
        quantity: 45,
        categoryId: createdCategories[3]._id,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
        promotion: 8,
        views: 1900
      },
      {
        name: 'Samsung Galaxy Watch6',
        description: 'Samsung Galaxy Watch6 44mm, LTE, đo huyết áp',
        price: 8990000,
        quantity: 35,
        categoryId: createdCategories[3]._id,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
        promotion: 12,
        views: 1400
      },
      
      // Máy ảnh
      {
        name: 'Canon EOS R6 Mark II',
        description: 'Canon EOS R6 Mark II, full-frame, 24.2MP, quay video 4K',
        price: 59990000,
        quantity: 12,
        categoryId: createdCategories[4]._id,
        image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=400',
        promotion: 0,
        views: 850
      },
      {
        name: 'Sony A7 IV',
        description: 'Sony Alpha 7 IV, full-frame, 33MP, ống kính 28-70mm',
        price: 64990000,
        quantity: 10,
        categoryId: createdCategories[4]._id,
        image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=400',
        promotion: 5,
        views: 720
      },
      
      // Tablet
      {
        name: 'iPad Pro 12.9 inch',
        description: 'iPad Pro 12.9 inch M2, 256GB, màn hình Liquid Retina XDR',
        price: 27990000,
        quantity: 30,
        categoryId: createdCategories[5]._id,
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400',
        promotion: 0,
        views: 1600
      },
      {
        name: 'Samsung Galaxy Tab S9 Ultra',
        description: 'Samsung Galaxy Tab S9 Ultra 14.6 inch, 256GB, S Pen',
        price: 24990000,
        quantity: 25,
        categoryId: createdCategories[5]._id,
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400',
        promotion: 10,
        views: 1300
      }
    ];

    for (const prod of products) {
      const existing = await Product.findOne({ name: prod.name });
      if (!existing) {
        // Map categoryId from JSON (1-6) to actual category _id
        const actualCategoryId = categoryMap[prod.categoryId] || prod.categoryId;
        await Product.create({
          ...prod,
          categoryId: actualCategoryId,
          originalPrice: prod.price
        });
        results.products.created++;
      } else {
        results.products.skipped++;
      }
    }

    return res.status(200).json({
      EC: 0,
      EM: "Seed dữ liệu thành công",
      data: {
        categories: {
          total: categories.length,
          created: results.categories.created,
          skipped: results.categories.skipped
        },
        products: {
          total: products.length,
          created: results.products.created,
          skipped: results.products.skipped
        }
      }
    });
  } catch (error) {
    console.log(">>> Error in seedData:", error);
    return res.status(500).json({
      EC: -1,
      EM: "Lỗi server"
    });
  }
};

module.exports = {
  seedData
};

