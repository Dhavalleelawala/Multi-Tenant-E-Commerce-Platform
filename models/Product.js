// models/Product.js
const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  sku: {
    type: String,
    required: true,
    unique: true
  },
  attributes: {
    size: String,
    color: String,
    material: String,
    style: String
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  compareAtPrice: {
    type: Number,
    min: 0
  },
  inventory: {
    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },
    lowStockThreshold: {
      type: Number,
      default: 5
    },
    sku: String,
    barcode: String
  },
  images: [{
    url: String,
    publicId: String,
    isDefault: Boolean
  }],
  weight: Number,
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
    unit: {
      type: String,
      enum: ['cm', 'in'],
      default: 'cm'
    }
  }
}, { timestamps: true });

const reviewSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  title: String,
  comment: String,
  images: [String],
  verifiedPurchase: {
    type: Boolean,
    default: false
  },
  helpful: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  }
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  // Tenant isolation
  store: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Store',
    required: true,
    index: true
  },
  
  vendor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  // Basic Information
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  description: {
    short: {
      type: String,
      maxlength: 500
    },
    long: {
      type: String,
      required: true
    }
  },
  
  // Categories & Tags
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
    index: true
  },
  subCategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category'
  },
  tags: [String],
  collections: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Collection'
  }],
  
  // Pricing
  pricing: {
    basePrice: {
      type: Number,
      required: true,
      min: 0
    },
    salePrice: {
      type: Number,
      min: 0
    },
    taxClass: {
      type: String,
      enum: ['standard', 'reduced', 'zero'],
      default: 'standard'
    },
    costPerItem: {
      type: Number,
      min: 0
    },
    profitMargin: Number
  },
  
  // Inventory Management
  inventory: {
    trackingEnabled: {
      type: Boolean,
      default: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },
    reserved: {
      type: Number,
      default: 0
    },
    available: {
      type: Number,
      default: 0
    },
    lowStockThreshold: {
      type: Number,
      default: 5
    },
    backorderAllowed: {
      type: Boolean,
      default: false
    },
    sku: {
      type: String,
      unique: true,
      sparse: true
    },
    barcode: String,
    location: String
  },
  
  // Variants (if product has variants)
  hasVariants: {
    type: Boolean,
    default: false
  },
  variants: [variantSchema],
  
  // Media
  images: [{
    url: {
      type: String,
      required: true
    },
    publicId: String,
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false
    },
    order: Number
  }],
  videos: [{
    url: String,
    type: {
      type: String,
      enum: ['youtube', 'vimeo', 'local']
    },
    thumbnail: String
  }],
  
  // SEO
  seo: {
    title: String,
    description: String,
    keywords: [String],
    ogImage: String,
    canonicalUrl: String
  },
  
  // Shipping
  shipping: {
    weight: {
      value: Number,
      unit: {
        type: String,
        enum: ['kg', 'g', 'lb'],
        default: 'kg'
      }
    },
    dimensions: {
      length: Number,
      width: Number,
      height: Number,
      unit: {
        type: String,
        enum: ['cm', 'in'],
        default: 'cm'
      }
    },
    freeShipping: {
      type: Boolean,
      default: false
    },
    internationalShipping: {
      type: Boolean,
      default: false
    },
    handlingTime: {
      type: Number,
      min: 1,
      max: 30,
      default: 2
    }
  },
  
  // Status & Visibility
  status: {
    type: String,
    enum: ['active', 'inactive', 'draft', 'archived', 'out_of_stock'],
    default: 'draft',
    index: true
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'password_protected'],
    default: 'public'
  },
  password: String,
  publishedAt: Date,
  
  // Sales & Marketing
  salesCount: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  wishlistCount: {
    type: Number,
    default: 0
  },
  
  // Reviews & Ratings
  reviews: [reviewSchema],
  averageRating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  ratingDistribution: {
    1: { type: Number, default: 0 },
    2: { type: Number, default: 0 },
    3: { type: Number, default: 0 },
    4: { type: Number, default: 0 },
    5: { type: Number, default: 0 }
  },
  
  // Additional Attributes
  attributes: [{
    name: String,
    value: mongoose.Schema.Types.Mixed,
    visible: {
      type: Boolean,
      default: true
    }
  }],
  
  // Warranty & Returns
  warranty: {
    period: String,
    policy: String
  },
  returnPolicy: String,
  
  // Metadata
  meta: {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    ipAddress: String,
    userAgent: String
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
productSchema.index({ store: 1, status: 1, createdAt: -1 });
productSchema.index({ store: 1, category: 1 });
productSchema.index({ slug: 1 });
productSchema.index({ 'pricing.basePrice': 1 });
productSchema.index({ salesCount: -1 });
productSchema.index({ averageRating: -1 });
productSchema.index({ tags: 1 });
productSchema.index({ name: 'text', 'description.short': 'text', 'description.long': 'text' });

// Virtual fields
productSchema.virtual('inventory.available').get(function() {
  if (!this.inventory.trackingEnabled) return null;
  return this.inventory.quantity - (this.inventory.reserved || 0);
});

productSchema.virtual('isLowStock').get(function() {
  return this.inventory.available <= this.inventory.lowStockThreshold;
});

productSchema.virtual('isOutOfStock').get(function() {
  return this.inventory.available <= 0;
});

productSchema.virtual('discountPercentage').get(function() {
  if (this.pricing.salePrice && this.pricing.basePrice) {
    return ((this.pricing.basePrice - this.pricing.salePrice) / this.pricing.basePrice) * 100;
  }
  return 0;
});

// Pre-save middleware
productSchema.pre('save', function(next) {
  // Calculate available quantity
  if (this.inventory.trackingEnabled) {
    this.inventory.available = this.inventory.quantity - (this.inventory.reserved || 0);
  }
  
  // Update status based on inventory
  if (this.status === 'active' && this.inventory.available <= 0 && !this.inventory.backorderAllowed) {
    this.status = 'out_of_stock';
  }
  
  // Generate slug if not provided
  if (!this.slug && this.name) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  
  // Update average rating
  if (this.reviews && this.reviews.length > 0) {
    const approvedReviews = this.reviews.filter(r => r.status === 'approved');
    const total = approvedReviews.reduce((sum, review) => sum + review.rating, 0);
    this.averageRating = total / approvedReviews.length;
    this.totalReviews = approvedReviews.length;
    
    // Update rating distribution
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    approvedReviews.forEach(review => {
      distribution[review.rating]++;
    });
    this.ratingDistribution = distribution;
  }
  
  next();
});

module.exports = mongoose.model('Product', productSchema);