/**
 * Product controller — CRUD, vendor list, search/filter, bulk mark/delete/import.
 * Always scoped to vendor ownership unless superAdmin. docs/02-PROJECT-FLOW.md (D).
 */
import Product from "../models/productModel.js";
import Category from "../models/categoryModel.js";
import Store from "../models/storeModel.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";
import cloudinary from "../configs/cloudinary.js";
import {
  ensureUniqueSku,
  generateProductSku,
  generateProductSlug,
} from "../utils/generateProductSku.js";
import {
  buildOptionGroups,
  buildVariantCombos,
  ensureHtmlDescription,
  parseImageUrls,
  parseSpecifications,
  rowsFromWorkbook,
  splitList,
  splitPiped,
  templateBuffer,
  validateProductType,
} from "../utils/bulkProductImport.js";

const BULK_MAX_ROWS = 200;

async function resolveCategory(categorySlug) {
  const value = String(categorySlug || "").trim();
  if (!value) return null;
  if (/^[0-9a-fA-F]{24}$/.test(value)) {
    return Category.findById(value);
  }
  return Category.findOne({
    $or: [
      { slug: new RegExp(`^${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
      { name: new RegExp(`^${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    ],
  });
}

function parseJsonField(value, fallback) {
  if (value == null || value === "") return fallback;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function normalizeProductPayload(body = {}) {
  const data = { ...body };
  delete data.images;
  delete data.removeImages;
  delete data.imageOrder;
  delete data.sku;
  delete data.slug;
  delete data.vendor;

  data.variants = parseJsonField(data.variants, []);
  data.aboutItems = parseJsonField(data.aboutItems, []);
  data.specifications = parseJsonField(data.specifications, []);
  data.optionGroups = parseJsonField(data.optionGroups, []);
  data.tags = parseJsonField(data.tags, data.tags ? [data.tags] : []);

  if (Array.isArray(data.aboutItems)) {
    data.aboutItems = data.aboutItems.map((s) => String(s).trim()).filter(Boolean);
  }
  if (Array.isArray(data.specifications)) {
    data.specifications = data.specifications
      .map((row) => ({
        label: String(row.label || "").trim(),
        value: String(row.value || "").trim(),
      }))
      .filter((row) => row.label && row.value);
  }
  if (Array.isArray(data.optionGroups)) {
    data.optionGroups = data.optionGroups
      .map((g) => ({
        key: String(g.key || "").trim(),
        label: String(g.label || g.key || "").trim(),
        values: Array.isArray(g.values)
          ? g.values.map((v) => String(v).trim()).filter(Boolean)
          : [],
      }))
      .filter((g) => g.key && g.values.length);
  }
  if (Array.isArray(data.variants)) {
    data.variants = data.variants.map((v) => ({
      ...v,
      stock: Number(v.stock) || 0,
      price: v.price != null && v.price !== "" ? Number(v.price) : undefined,
      discountPrice:
        v.discountPrice != null && v.discountPrice !== ""
          ? Number(v.discountPrice)
          : undefined,
    }));
    const variantStock = data.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
    if (variantStock > 0 && (data.stock == null || data.stock === "")) {
      data.stock = variantStock;
    }
  }

  if (data.price != null) data.price = Number(data.price);
  if (data.discountPrice != null && data.discountPrice !== "") {
    data.discountPrice = Number(data.discountPrice);
  } else if (data.discountPrice === "") {
    data.discountPrice = undefined;
  }
  if (data.stock != null) data.stock = Number(data.stock);
  if (data.isFeatured != null) {
    data.isFeatured =
      data.isFeatured === true ||
      data.isFeatured === "true" ||
      data.isFeatured === "1";
  }

  return data;
}

export const createProduct = async (req, res) => {
  try {
    let images = Array.isArray(req.body.images) ? req.body.images : [];

    if (req.files && req.files.length > 0) {
      images = [];
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, "products");

        images.push({
          public_id: result.public_id,
          url: result.secure_url,
        });
      }
    }

    const body = normalizeProductPayload(req.body);
    const variants = body.variants || [];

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
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (
      req.user.role === "vendor" &&
      String(product.vendor) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const body = normalizeProductPayload(req.body);

    Object.assign(product, body);

    // Reorder existing gallery images (drag-and-drop from vendor panel)
    if (req.body.imageOrder != null) {
      const order = parseJsonField(req.body.imageOrder, null);
      if (Array.isArray(order) && order.length) {
        const byId = new Map(
          (product.images || []).map((img) => [img.public_id, img])
        );
        const ordered = [];
        for (const id of order) {
          const img = byId.get(id);
          if (img) {
            ordered.push(img);
            byId.delete(id);
          }
        }
        // Keep any images not listed (shouldn't normally happen)
        for (const img of byId.values()) ordered.push(img);
        product.images = ordered;
      }
    }

    if (req.files?.length) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, "products");
        product.images.push({
          public_id: result.public_id,
          url: result.secure_url,
        });
      }
    }

    if (req.body.removeImages) {
      let removeIds = req.body.removeImages;
      if (typeof removeIds === "string") {
        try {
          removeIds = JSON.parse(removeIds);
        } catch {
          removeIds = [removeIds];
        }
      }
      const toRemove = new Set(Array.isArray(removeIds) ? removeIds : []);
      const kept = [];
      for (const image of product.images) {
        if (toRemove.has(image.public_id)) {
          if (image.public_id) {
            await cloudinary.uploader.destroy(image.public_id);
          }
        } else {
          kept.push(image);
        }
      }
      product.images = kept;
    }

    if (product.images.length > 8) {
      return res.status(400).json({
        success: false,
        message: "Maximum 8 product images allowed",
      });
    }

    await product.save();
    await product.populate("category");
    await product.populate("store");

    res.status(200).json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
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

    if (
      req.user.role === "vendor" &&
      String(product.vendor) !== String(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    // Delete images from Cloudinary
    if (product.images && product.images.length > 0) {
      for (const image of product.images) {
        if (image.public_id && !String(image.public_id).startsWith("bulk_import_")) {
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

function vendorProductFilter(req) {
  if (req.user.role === "superAdmin") return {};
  return { vendor: req.user.id };
}

/** Bulk mark products active / inactive */
export const bulkMarkProducts = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids) ? req.body.ids.filter(Boolean) : [];
    const status =
      String(req.body.status || "").toLowerCase() === "inactive"
        ? "inactive"
        : "active";

    if (!ids.length) {
      return res.status(400).json({
        success: false,
        message: "Select at least one product.",
      });
    }

    const result = await Product.updateMany(
      { _id: { $in: ids }, ...vendorProductFilter(req) },
      { $set: { status } }
    );

    return res.status(200).json({
      success: true,
      message: `Marked ${result.modifiedCount} product(s) as ${status}.`,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      status,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/** Bulk delete products owned by vendor */
export const bulkDeleteProducts = async (req, res) => {
  try {
    const ids = Array.isArray(req.body.ids) ? req.body.ids.filter(Boolean) : [];
    if (!ids.length) {
      return res.status(400).json({
        success: false,
        message: "Select at least one product.",
      });
    }

    const products = await Product.find({
      _id: { $in: ids },
      ...vendorProductFilter(req),
    });

    for (const product of products) {
      if (product.images?.length) {
        for (const image of product.images) {
          if (
            image.public_id &&
            !String(image.public_id).startsWith("bulk_import_")
          ) {
            try {
              await cloudinary.uploader.destroy(image.public_id);
            } catch {
              /* continue */
            }
          }
        }
      }
    }

    const result = await Product.deleteMany({
      _id: { $in: products.map((p) => p._id) },
    });

    return res.status(200).json({
      success: true,
      message: `Deleted ${result.deletedCount} product(s).`,
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    return res.status(500).json({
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

export const downloadBulkTemplate = async (req, res) => {
  try {
    const format = String(req.query.format || "xlsx").toLowerCase() === "csv" ? "csv" : "xlsx";
    const buffer = templateBuffer(format);
    const filename =
      format === "csv" ? "product-bulk-template.csv" : "product-bulk-template.xlsx";
    const contentType =
      format === "csv"
        ? "text/csv; charset=utf-8"
        : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const bulkImportProducts = async (req, res) => {
  try {
    if (!req.file?.buffer) {
      return res.status(400).json({
        success: false,
        message: "Please upload a CSV or Excel file",
      });
    }

    const store = await Store.findOne({ vendorId: req.user.id });
    if (!store) {
      return res.status(400).json({
        success: false,
        message: "Create your store before importing products",
      });
    }

    const rows = rowsFromWorkbook(req.file.buffer);
    if (!rows.length) {
      return res.status(400).json({
        success: false,
        message: "No product rows found in the file",
      });
    }
    if (rows.length > BULK_MAX_ROWS) {
      return res.status(400).json({
        success: false,
        message: `Too many rows. Import at most ${BULK_MAX_ROWS} products per file.`,
      });
    }

    const created = [];
    const errors = [];

    for (let i = 0; i < rows.length; i += 1) {
      const rowNumber = i + 2; // header is row 1
      const row = rows[i];

      try {
        const name = String(row.name || "").trim();
        const description = ensureHtmlDescription(row.description);
        const price = Number(row.price);
        const productType = validateProductType(row.productType);

        if (!name) throw new Error("name is required");
        if (!description) throw new Error("description is required");
        if (!Number.isFinite(price) || price < 0) throw new Error("valid price is required");
        if (!productType) {
          throw new Error("productType must be a supported type (see template Instructions)");
        }

        const categoryDoc = await resolveCategory(row.categorySlug);
        if (!categoryDoc) {
          throw new Error("categorySlug must match an existing category slug or name");
        }

        const discountPrice =
          row.discountPrice != null && String(row.discountPrice).trim() !== ""
            ? Number(row.discountPrice)
            : undefined;
        if (discountPrice != null && !Number.isFinite(discountPrice)) {
          throw new Error("discountPrice must be a number");
        }

        const stock = Number(row.stock);
        const stockValue = Number.isFinite(stock) && stock >= 0 ? stock : 0;
        const status =
          String(row.status || "active").trim().toLowerCase() === "inactive"
            ? "inactive"
            : "active";

        const optionGroups = buildOptionGroups(row);
        const variants = buildVariantCombos(optionGroups, {
          stock: stockValue,
          price,
          discountPrice,
        });
        const totalStock = variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
        const aboutItems = splitPiped(row.aboutItems);
        const specifications = parseSpecifications(row.specifications);
        const tags = splitList(row.tags);
        const images = parseImageUrls(row.imageUrls);

        const payload = {
          name,
          description,
          shortDescription: String(row.shortDescription || "").trim() || undefined,
          brand: String(row.brand || "").trim() || undefined,
          productType,
          category: categoryDoc._id,
          store: store._id,
          price,
          discountPrice,
          stock: totalStock,
          status,
          aboutItems,
          specifications,
          optionGroups,
          variants,
          tags,
          images,
        };

        const baseSku = generateProductSku({
          name: payload.name,
          brand: payload.brand,
          storeId: payload.store,
          variants,
        });
        const sku = await ensureUniqueSku(Product, baseSku);
        const slug = generateProductSlug(payload.name);

        const product = await Product.create({
          ...payload,
          vendor: req.user.id,
          sku,
          slug,
        });

        created.push({
          row: rowNumber,
          id: product._id,
          name: product.name,
          sku: product.sku,
        });
      } catch (err) {
        errors.push({
          row: rowNumber,
          name: String(row?.name || "").trim() || undefined,
          message: err.message || "Failed to import row",
        });
      }
    }

    res.status(created.length ? 201 : 400).json({
      success: created.length > 0,
      createdCount: created.length,
      errorCount: errors.length,
      created,
      errors,
      message:
        created.length > 0
          ? `Imported ${created.length} product(s)${errors.length ? `, ${errors.length} row(s) failed` : ""}`
          : "No products were imported",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
