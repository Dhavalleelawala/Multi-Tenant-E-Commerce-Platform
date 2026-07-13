import Product from "../models/productModel.js";
import Category from "../models/categoryModel.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import cloudinary from "../configs/cloudinary.js";
import {
  ensureUniqueSku,
  generateProductSku,
  generateProductSlug,
} from "../utils/generateProductSku.js";

export const createProduct = async (req, res) => {
  try {
    let images = Array.isArray(req.body.images) ? req.body.images : [];

    if (req.files && req.files.length > 0) {
      images = [];
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer);

        images.push({
          public_id: result.public_id,
          url: result.secure_url,
        });
      }
    }

    let variants = [];
    if (req.body.variants) {
      try {
        variants =
          typeof req.body.variants === "string"
            ? JSON.parse(req.body.variants)
            : req.body.variants;
      } catch {
        variants = [];
      }
    }

    const body = { ...req.body };
    delete body.variants;
    delete body.sku;
    delete body.slug;

    const baseSku = generateProductSku({
      name: body.name,
      brand: body.brand,
      storeId: body.store,
      variants,
    });
    const sku = await ensureUniqueSku(Product, baseSku);
    const slug = generateProductSlug(body.name);

    const product = await Product.create({
      ...body,
      vendor: req.user.id,
      images,
      variants,
      sku,
      slug,
    });

    res.status(201).json({
      success: true,
      product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getVendorProducts = async (req, res) => {
  try {
    const products = await Product.find({
      vendor: req.user.id,
    }).populate("category");

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const getProduct = async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate("category")
    .populate("store");

  res.status(200).json(product);
};

export const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      message: "Product not found",
    });
  }

  Object.assign(product, req.body);

  await product.save();

  res.status(200).json(product);
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Delete images from Cloudinary
    if (product.images && product.images.length > 0) {
      for (const image of product.images) {
        if (image.public_id) {
          await cloudinary.uploader.destroy(image.public_id);
        }
      }
    }

    // Delete product from database
    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAllProducts = async (req, res) => {
  try {
    const query = {};

    if (req.query.store) {
      query.store = req.query.store;
    }

    if (req.query.status) {
      query.status = req.query.status;
    }

    if (req.query.category) {
      const categoryParam = req.query.category;
      if (/^[0-9a-fA-F]{24}$/.test(categoryParam)) {
        query.category = categoryParam;
      } else {
        const categoryDoc = await Category.findOne({ slug: categoryParam });
        if (categoryDoc) {
          query.category = categoryDoc._id;
        } else {
          return res.status(200).json([]);
        }
      }
    }

    const products = await Product.find(query)
      .populate("category")
      .populate("store")
      .sort({ createdAt: -1 });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const searchProducts = async (req, res) => {
  const keyword = req.query.keyword;

  const products = await Product.find({
    name: {
      $regex: keyword,
      $options: "i",
    },
  })
    .populate("category")
    .populate("store");

  res.status(200).json(products);
};

export const filterProducts = async (req, res) => {
  const { category, minPrice, maxPrice } = req.query;

  const query = {};

  if (category) query.category = category;

  if (minPrice && maxPrice) {
    query.price = {
      $gte: minPrice,
      $lte: maxPrice,
    };
  }

  const products = await Product.find(query);

  res.status(200).json(products);
};
