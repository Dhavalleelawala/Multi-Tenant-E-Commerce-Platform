import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { productApi, storeApi } from "../../api/services";

const initialForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  sku: "",
  brand: "",
  status: "active",
};

const VendorProducts = () => {
  const user = useSelector((state) => state.user.user);
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState([]);
  const [message, setMessage] = useState("");

  async function loadProducts() {
    const response = await productApi.vendorList();
    setProducts(response.data || []);
  }

  useEffect(() => {
    async function load() {
      try {
        const storeRes = await storeApi.getByVendor(user.id);
        setStore(storeRes.data.data);
        await loadProducts();
      } catch (err) {
        setMessage(err.response?.data?.message || "Create your store before adding products.");
      }
    }

    if (user?.id) load();
  }, [user?.id]);

  function updateField(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  async function handleCreate(event) {
    event.preventDefault();
    if (!store?._id) {
      setMessage("Create a store first.");
      return;
    }

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      formData.append("store", store._id);
      images.forEach((file) => formData.append("images", file));

      await productApi.create(formData);
      setForm(initialForm);
      setImages([]);
      setMessage("Product created successfully.");
      await loadProducts();
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to create product.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this product?")) return;
    try {
      await productApi.remove(id);
      await loadProducts();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  }

  async function handleStockUpdate(product) {
    const stock = window.prompt("New stock value", String(product.stock ?? 0));
    if (stock === null) return;

    try {
      await productApi.update(product._id, { stock: Number(stock) });
      await loadProducts();
    } catch (err) {
      alert(err.response?.data?.message || "Update failed");
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Products</h2>
        <p className="page-subtitle">Create and manage your catalog.</p>
      </div>

      <div className="form-card">
        <h3>Add Product</h3>
        <form className="panel-form" onSubmit={handleCreate}>
          <input name="name" placeholder="Product name" value={form.name} onChange={updateField} required />
          <textarea name="description" placeholder="Description" value={form.description} onChange={updateField} required />
          <input name="price" type="number" min="0" placeholder="Price" value={form.price} onChange={updateField} required />
          <input name="stock" type="number" min="0" placeholder="Stock" value={form.stock} onChange={updateField} required />
          <input name="sku" placeholder="SKU" value={form.sku} onChange={updateField} />
          <input name="brand" placeholder="Brand" value={form.brand} onChange={updateField} />
          <select name="status" value={form.status} onChange={updateField}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <input type="file" accept="image/*" multiple onChange={(e) => setImages(Array.from(e.target.files || []))} />
          <button className="panel-btn" type="submit" disabled={!store}>
            Create Product
          </button>
        </form>
        {message ? <p className="muted">{message}</p> : null}
      </div>

      <div className="table-card">
        <h3>Your Products</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id}>
                <td>{product.name}</td>
                <td>₹{product.price}</td>
                <td>{product.stock}</td>
                <td>
                  <span className="status-chip">{product.status}</span>
                </td>
                <td className="row-actions">
                  <button type="button" className="panel-btn secondary" onClick={() => handleStockUpdate(product)}>
                    Update Stock
                  </button>
                  <button type="button" className="panel-btn danger" onClick={() => handleDelete(product._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VendorProducts;
