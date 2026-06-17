// routes/productRoutes.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Product routes
router.post(
  '/stores/:storeId/products',
  protect,
  authorize('vendor', 'superadmin'),
  upload.array('images', 10),
  productController.createProduct
);

router.get(
  '/stores/:storeId/products',
  productController.getProducts
);

router.post(
  '/stores/:storeId/products/bulk-import',
  protect,
  authorize('vendor', 'superadmin'),
  productController.bulkImportProducts
);

router.put(
  '/stores/:storeId/products/bulk-inventory',
  protect,
  authorize('vendor', 'superadmin'),
  productController.bulkUpdateInventory
);

router.get(
  '/products/:productId',
  productController.getProduct
);

router.put(
  '/products/:productId',
  protect,
  authorize('vendor', 'superadmin'),
  upload.array('images', 10),
  productController.updateProduct
);

router.delete(
  '/products/:productId',
  protect,
  authorize('vendor', 'superadmin'),
  productController.deleteProduct
);

router.post(
  '/products/:productId/reviews',
  protect,
  authorize('customer'),
  productController.addReview
);

module.exports = router;