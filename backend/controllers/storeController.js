/**
 * Store controller — vendor creates/updates the single store linked to their user.
 */
import {
  createStore as createStoreService,
  getAllStores as getAllStoresService,
  getStoreById,
  getStoreByVendorId,
  updateStoreById,
  deleteStoreById,
} from "../services/storeService.js";

const createStore = async (req, res) => {
  try {
    const vendorId = req.body.vendorId || req.user?.id;
    const { storeName, email, description, phone, address } = req.body;

    if (!storeName || !email || !vendorId) {
      return res.status(400).json({
        message: "storeName, email and vendorId are required",
      });
    }

    const store = await createStoreService({
      storeName,
      email,
      vendorId,
      description: description || `${storeName} store`,
      phone: phone || "N/A",
      address: address || "N/A",
      isActive: req.body.isActive !== undefined ? req.body.isActive : true,
    });

    return res.status(201).json({
      success: true,
      data: store,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

const getAllStores = async (req, res) => {
  try {
    const stores = await getAllStoresService();

    return res.status(200).json({
      success: true,
      count: stores.length,
      data: stores,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

const getStore = async (req, res) => {
  try {
    const store = await getStoreById(req.params.id);

    if (!store) {
      return res.status(404).json({
        message: "Store not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: store,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

const getStoreByVendor = async (req, res) => {
  try {
    const store = await getStoreByVendorId(req.params.vendorId);

    if (!store) {
      return res.status(404).json({
        message: "Store not found for this vendor",
      });
    }

    return res.status(200).json({
      success: true,
      data: store,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

const updateStore = async (req, res) => {
  try {
    const store = await updateStoreById(req.params.id, req.body);

    if (!store) {
      return res.status(404).json({
        message: "Store not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: store,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

const deleteStore = async (req, res) => {
  try {
    const store = await deleteStoreById(req.params.id);

    if (!store) {
      return res.status(404).json({
        message: "Store not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Store deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export {
  createStore,
  getAllStores,
  getStore,
  getStoreByVendor,
  updateStore,
  deleteStore,
};
