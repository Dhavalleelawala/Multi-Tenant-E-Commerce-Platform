import {
  createStore as createStoreService,
  getAllStores as getAllStoresService,
  getStoreById,
  updateStoreById,
  deleteStoreById,
} from "../services/storeService.js";

const createStore = async (req, res) => {
  try {
    const { storeName, email, vendorId } = req.body;

    if (!storeName || !email || !vendorId) {
      return res.status(400).json({
        message: "storeName, email and vendorId are required",
      });
    }

    const store = await createStoreService(req.body);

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

const storeController = {
  createStore,
  getAllStores,
  getStore,
  updateStore,
  deleteStore,
};

export default storeController;