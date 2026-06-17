// services/productService.js
const Product = require('../models/Product');
const redis = require('../config/redis');

class ProductService {
  // Cache product data
  static async cacheProduct(productId, data, ttl = 3600) {
    await redis.setex(`product:${productId}`, ttl, JSON.stringify(data));
  }
  
  // Get cached product
  static async getCachedProduct(productId) {
    const cached = await redis.get(`product:${productId}`);
    return cached ? JSON.parse(cached) : null;
  }
  
  // Update product search index
  static async updateSearchIndex(productId) {
    const product = await Product.findById(productId)
      .select('name description tags category');
    
    // Implement search engine indexing (Elasticsearch/Algolia)
    // await searchClient.index({
    //   index: 'products',
    //   id: productId,
    //   body: product
    // });
  }
  
  // Generate product recommendations
  static async getRecommendations(productId, limit = 10) {
    const product = await Product.findById(productId);
    if (!product) return [];
    
    // Collaborative filtering based on purchase history
    const recommendations = await Product.aggregate([
      {
        $match: {
          _id: { $ne: product._id },
          store: product.store,
          status: 'active',
          category: product.category
        }
      },
      {
        $lookup: {
          from: 'orders',
          localField: '_id',
          foreignField: 'items.product',
          as: 'purchases'
        }
      },
      {
        $addFields: {
          popularity: { $size: '$purchases' }
        }
      },
      { $sort: { popularity: -1, averageRating: -1 } },
      { $limit: limit }
    ]);
    
    return recommendations;
  }
  
  // Validate inventory before checkout
  static async validateInventory(items) {
    const validation = {
      valid: true,
      errors: []
    };
    
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        validation.valid = false;
        validation.errors.push(`Product ${item.productId} not found`);
        continue;
      }
      
      const requestedQty = item.quantity;
      const availableQty = product.inventory.available;
      
      if (requestedQty > availableQty) {
        validation.valid = false;
        validation.errors.push(
          `${product.name}: Only ${availableQty} available, you requested ${requestedQty}`
        );
      }
    }
    
    return validation;
  }
  
  // Reserve inventory
  static async reserveInventory(items, orderId) {
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
      for (const item of items) {
        await Product.findByIdAndUpdate(
          item.productId,
          {
            $inc: {
              'inventory.reserved': item.quantity
            }
          },
          { session }
        );
      }
      
      await session.commitTransaction();
      return { success: true };
    } catch (error) {
      await session.abortTransaction();
      return { success: false, error: error.message };
    } finally {
      session.endSession();
    }
  }
  
  // Release reserved inventory
  static async releaseInventory(orderId) {
    // Implementation for releasing inventory on order cancellation
  }
}

module.exports = ProductService;