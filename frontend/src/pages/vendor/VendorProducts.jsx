import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { productApi, storeApi } from "../../api/services";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";
import { notify } from "../../utils/notify";

const initialForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  brand: "",
  color: "",
  size: "",
  status: "active",
};

function previewSku({ name, brand, color, size }) {
  const part = (value, max = 10) =>
    String(value || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "")
      .slice(0, max);

  const brandPart = part(brand, 6) || "PRD";
  const namePart = part(name, 12) || "ITEM";
  const colorMap = {
    black: "BLK",
    white: "WHT",
    red: "RED",
    blue: "BLU",
    green: "GRN",
    yellow: "YLW",
    grey: "GRY",
    gray: "GRY",
  };
  const colorKey = String(color || "").trim().toLowerCase();
  const colorPart = colorMap[colorKey] || part(color, 4);
  const sizePart = part(size, 4);
  return [brandPart, namePart, colorPart, sizePart, "AUTO"]
    .filter(Boolean)
    .join("-");
}

const VendorProducts = () => {
  const user = useSelector((state) => state.user.user);
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState([]);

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
        notify.fromError(err, "Create your store before adding products.");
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
      notify.warning("Create a store first.");
      return;
    }

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === "color" || key === "size") return;
        formData.append(key, value);
      });
      formData.append("store", store._id);
      if (form.color || form.size) {
        formData.append(
          "variants",
          JSON.stringify([
            {
              color: form.color || undefined,
              size: form.size || undefined,
              stock: Number(form.stock) || 0,
            },
          ])
        );
      }
      images.forEach((file) => formData.append("images", file));

      await productApi.create(formData);
      setForm(initialForm);
      setImages([]);
      notify.success("Product created successfully. SKU was auto-generated.");
      await loadProducts();
    } catch (err) {
      notify.fromError(err, "Failed to create product.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this product?")) return;
    try {
      await productApi.remove(id);
      notify.success("Product deleted.");
      await loadProducts();
    } catch (err) {
      notify.fromError(err, "Delete failed");
    }
  }

  async function handleStockUpdate(product) {
    const stock = window.prompt("New stock value", String(product.stock ?? 0));
    if (stock === null) return;

    try {
      await productApi.update(product._id, { stock: Number(stock) });
      notify.success("Stock updated.");
      await loadProducts();
    } catch (err) {
      notify.fromError(err, "Update failed");
    }
  }

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(products, {
    pageSize: 10,
  });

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
          <input name="brand" placeholder="Brand" value={form.brand} onChange={updateField} />
          <input name="color" placeholder="Variant color (optional)" value={form.color} onChange={updateField} />
          <input name="size" placeholder="Variant size (optional)" value={form.size} onChange={updateField} />
          <p className="muted" style={{ margin: 0 }}>
            SKU (auto): <strong>{previewSku(form)}</strong>
          </p>
          <select name="status" value={form.status} onChange={updateField}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <input type="file" accept="image/*" multiple onChange={(e) => setImages(Array.from(e.target.files || []))} />
          <button className="panel-btn" type="submit" disabled={!store}>
            Create Product
          </button>
        </form>
      </div>

      <div className="table-card">
        <h3>Your Products</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Variants</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((product) => (
              <tr key={product._id}>
                <td>{product.name}</td>
                <td>
                  <code>{product.sku || "—"}</code>
                </td>
                <td>₹{product.price}</td>
                <td>{product.stock}</td>
                <td>
                  {(product.variants || [])
                    .map((v) => [v.color, v.size].filter(Boolean).join(" / "))
                    .filter(Boolean)
                    .join(", ") || "—"}
                </td>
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
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          from={from}
          to={to}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};

export default VendorProducts;
