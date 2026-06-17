// controllers/productController.js
const Product = require('../models/Product');
const Category = require('../models/Category');
const cloudinary = require('../config/cloudinary');
const mongoose = require('mongoose');

// Create Product
exports.createProduct = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { storeId } = req.params;
    const vendorId = req.user.id;
    
    // Verify vendor owns the store
    const store = await Store.findOne({ _id: storeId, vendor: vendorId });
    if (!store) {
      return res.status(403).json({ error: 'Unauthorized: You don\'t own this store' });
    }
    
    // Generate unique slug
    let slug = req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    let existingProduct = await Product.findOne({ slug });
    if (existingProduct) {
      slug = `${slug}-${Date.now()}`;
    }
    
    const productData = {
      ...req.body,
      store: storeId,
      vendor: vendorId,
      slug,
      'meta.createdBy': vendorId,
      'inventory.available': req.body.inventory?.quantity || 0
    };
    
    const product = new Product(productData);
    await product.save({ session });
    
    // Update category product count
    if (product.category) {
      await Category.findByIdAndUpdate(
        product.category,
        { $inc: { productCount: 1 } },
        { session }
      );
    }
    
    await session.commitTransaction();
    
    res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ error: error.message });
  } finally {
    session.endSession();
  }
};

// Get Products with Filtering, Sorting, Pagination
exports.getProducts = async (req, res) => {
  try {
    const { storeId } = req.params;
    const {
      page = 1,
      limit = 20,
      sort = '-createdAt',
      category,
      minPrice,
      maxPrice,
      minRating,
      status,
      search,
      tags,
      hasVariants,
      inStock
    } = req.query;
    
    const query = { store: storeId };
    
    // Filters
    if (category) query.category = category;
    if (status) query.status = status;
    if (hasVariants !== undefined) query.hasVariants = hasVariants === 'true';
    if (tags) query.tags = { $in: tags.split(',') };
    
    // Price filter
    if (minPrice || maxPrice) {
      query['pricing.basePrice'] = {};
      if (minPrice) query['pricing.basePrice'].$gte = parseFloat(minPrice);
      if (maxPrice) query['pricing.basePrice'].$lte = parseFloat(maxPrice);
    }
    
    // Rating filter
    if (minRating) {
      query.averageRating = { $gte: parseFloat(minRating) };
    }
    
    // Stock filter
    if (inStock === 'true') {
      query['inventory.available'] = { $gt: 0 };
    } else if (inStock === 'false') {
      query['inventory.available'] = { $lte: 0 };
    }
    
    // Search
    if (search) {
      query.$text = { $search: search };
    }
    
    const products = await Product.find(query)
      .populate('category', 'name slug')
      .populate('vendor', 'name email')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Product.countDocuments(query);
    
    res.json({
      success: true,
      data: products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Single Product
exports.getProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const product = await Product.findById(productId)
      .populate('category', 'name slug path')
      .populate('vendor', 'name email storeName')
      .populate('reviews.customer', 'name avatar');
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Increment view count
    product.views += 1;
    await product.save();
    
    // Get related products
    const relatedProducts = await Product.find({
      store: product.store,
      category: product.category,
      status: 'active',
      _id: { $ne: product._id }
    })
      .limit(10)
      .select('name slug pricing.images images');
    
    res.json({
      success: true,
      data: product,
      related: relatedProducts
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update Product
exports.updateProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const vendorId = req.user.id;
    
    const product = await Product.findById(productId);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Verify ownership
    if (product.vendor.toString() !== vendorId && req.user.role !== 'superadmin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    // Update slug if name changed
    if (req.body.name && req.body.name !== product.name) {
      let newSlug = req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const existingProduct = await Product.findOne({ slug: newSlug, _id: { $ne: productId } });
      if (existingProduct) {
        newSlug = `${newSlug}-${Date.now()}`;
      }
      req.body.slug = newSlug;
    }
    
    req.body['meta.updatedBy'] = vendorId;
    
    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      data: updatedProduct
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete Product (Soft delete)
exports.deleteProduct = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { productId } = req.params;
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Delete images from Cloudinary
    for (const image of product.images) {
      if (image.publicId) {
        await cloudinary.uploader.destroy(image.publicId);
      }
    }
    
    // Soft delete or hard delete
    if (req.query.permanent === 'true') {
      await product.remove({ session });
    } else {
      product.status = 'archived';
      await product.save({ session });
    }
    
    // Decrement category product count
    await Category.findByIdAndUpdate(
      product.category,
      { $inc: { productCount: -1 } },
      { session }
    );
    
    await session.commitTransaction();
    
    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ error: error.message });
  } finally {
    session.endSession();
  }
};

// Bulk Import Products
exports.bulkImportProducts = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { storeId } = req.params;
    const { products } = req.body;
    const vendorId = req.user.id;
    
    const importedProducts = [];
    const errors = [];
    
    for (let i = 0; i < products.length; i++) {
      try {
        const productData = products[i];
        
        // Generate slug
        let slug = productData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        let existingProduct = await Product.findOne({ slug });
        if (existingProduct) {
          slug = `${slug}-${Date.now()}-${i}`;
        }
        
        const product = new Product({
          ...productData,
          store: storeId,
          vendor: vendorId,
          slug,
          'inventory.available': productData.inventory?.quantity || 0
        });
        
        await product.save({ session });
        importedProducts.push(product);
      } catch (error) {
        errors.push({ index: i, error: error.message });
      }
    }
    
    await session.commitTransaction();
    
    res.json({
      success: true,
      imported: importedProducts.length,
      errors,
      data: importedProducts
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ error: error.message });
  } finally {
    session.endSession();
  }
};

// Update Inventory (Bulk)
exports.bulkUpdateInventory = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { storeId } = req.params;
    const { updates } = req.body;
    
    const operations = updates.map(update => ({
      updateOne: {
        filter: { _id: update.productId, store: storeId },
        update: {
          $set: {
            'inventory.quantity': update.quantity,
            'inventory.available': update.quantity - (update.reserved || 0),
            'inventory.lowStockThreshold': update.lowStockThreshold
          }
        }
      }
    }));
    
    const result = await Product.bulkWrite(operations, { session });
    
    await session.commitTransaction();
    
    res.json({
      success: true,
      modifiedCount: result.modifiedCount,
      matchedCount: result.matchedCount
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({ error: error.message });
  } finally {
    session.endSession();
  }
};

// Add Review
exports.addReview = async (req, res) => {
  try {
    const { productId } = req.params;
    const customerId = req.user.id;
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Check if customer already reviewed
    const alreadyReviewed = product.reviews.some(
      review => review.customer.toString() === customerId
    );
    
    if (alreadyReviewed) {
      return res.status(400).json({ error: 'You have already reviewed this product' });
    }
    
    // Check if customer purchased the product
    const hasPurchased = await Order.findOne({
      'items.product': productId,
      customer: customerId,
      status: 'delivered'
    });
    
    const review = {
      customer: customerId,
      rating: req.body.rating,
      title: req.body.title,
      comment: req.body.comment,
      images: req.body.images || [],
      verifiedPurchase: !!hasPurchased
    };
    
    product.reviews.push(review);
    await product.save();
    
    res.status(201).json({
      success: true,
      data: review
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};