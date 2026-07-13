import apiInstance from "./apiInstaince";

export const storeApi = {
  list: () => apiInstance.get("/store"),
  getById: (id) => apiInstance.get(`/store/${id}`),
  getByVendor: (vendorId) => apiInstance.get(`/store/vendor/${vendorId}`),
  create: (payload) => apiInstance.post("/store", payload),
  update: (id, payload) => apiInstance.put(`/store/${id}`, payload),
  remove: (id) => apiInstance.delete(`/store/${id}`),
};

export const productApi = {
  list: (params) => apiInstance.get("/product", { params }),
  search: (keyword) => apiInstance.get("/product/search", { params: { keyword } }),
  filter: (params) => apiInstance.get("/product/filter", { params }),
  getById: (id) => apiInstance.get(`/product/${id}`),
  vendorList: () => apiInstance.get("/product/vendor"),
  create: (formData) =>
    apiInstance.post("/product/create", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, payload) => apiInstance.put(`/product/${id}`, payload),
  remove: (id) => apiInstance.delete(`/product/${id}`),
};

export const orderApi = {
  create: (payload) => apiInstance.post("/order/create", payload),
  byCustomer: (customerId) => apiInstance.get(`/order/customer/${customerId}`),
  byStore: (storeId) => apiInstance.get(`/order/store/${storeId}`),
  getById: (id) => apiInstance.get(`/order/${id}`),
  updateStatus: (id, status) => apiInstance.put(`/order/status/${id}`, { status }),
  pay: (id, paymentMethod) => apiInstance.post(`/order/pay/${id}`, { paymentMethod }),
  verifyPayment: (payload) => apiInstance.post("/order/verify-payment", payload),
  razorpayConfig: () => apiInstance.get("/order/razorpay/config"),
  updatePayment: (id, payload) => apiInstance.put(`/order/payment/${id}`, payload),
  cancel: (id) => apiInstance.put(`/order/cancel/${id}`),
  returnOrder: (id) => apiInstance.put(`/order/return/${id}`),
  listAll: () => apiInstance.get("/order"),
  remove: (id) => apiInstance.delete(`/order/${id}`),
};

export const categoryApi = {
  list: (params) => apiInstance.get("/category", { params }),
  getBySlug: (slug) => apiInstance.get(`/category/${slug}`),
  create: (payload) => apiInstance.post("/category", payload),
  update: (id, payload) => apiInstance.put(`/category/${id}`, payload),
};

export const userApi = {
  getById: (id) => apiInstance.get(`/user/${id}`),
  update: (id, payload) => apiInstance.put(`/user/updateUser/${id}`, payload),
  list: (params) => apiInstance.get("/user/admin/users", { params }),
  toggleStatus: (id, isActive) =>
    apiInstance.patch(`/user/admin/users/${id}/status`, { isActive }),
  remove: (id) => apiInstance.delete(`/user/deleteUser/${id}`),
};
