import storeModel from "../models/storeModel.js";

export const createStore = async (storeData) => {
  return await storeModel.create(storeData);
};

export const getAllStores = async () => {
  return await storeModel.find({});
};

export const getStoreById = async (id) => {
  return await storeModel.findById(id);
};

export const updateStoreById = async (id, updateData) => {
  return await storeModel.findByIdAndUpdate(id, updateData, {
    new: true,
  });
};

export const deleteStoreById = async (id) => {
  return await storeModel.findByIdAndDelete(id);
};