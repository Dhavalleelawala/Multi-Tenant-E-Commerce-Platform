import { useEffect, useMemo, useState } from "react";
import { productApi, categoryApi } from "../../api/services";
import Pagination from "../../components/Pagination";
import usePagination from "../../hooks/usePagination";
import "../../layouts/PanelLayout.css";
import { notify } from "../../utils/notify";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const params = {};
      if (status !== "all") params.status = status;
      if (category !== "all") params.category = category;
      const [productsRes, categoriesRes] = await Promise.all([
        productApi.list(params),
        categoryApi.list(),
      ]);
      setProducts(productsRes.data || []);
      setCategories(categoriesRes.data?.data || []);
    } catch (err) {
      notify.fromError(err, "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch(console.error);
  }, [category, status]);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.store?.storeName?.toLowerCase().includes(q)
    );
  }, [products, keyword]);

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(filtered, {
    pageSize: 10,
    resetKey: `${keyword}|${category}|${status}`,
  });

  async function toggleStatus(product) {
    const next = product.status === "active" ? "inactive" : "active";
    try {
      await productApi.update(product._id, { status: next });
      notify.success(`Marked "${product.name}" as ${next}.`);
      await load();
    } catch (err) {
      notify.fromError(err, "Failed to update product.");
    }
  }

  async function removeProduct(product) {
    if (!window.confirm(`Delete product "${product.name}"?`)) return;
    try {
      await productApi.remove(product._id);
      notify.success(`Deleted "${product.name}".`);
      await load();
    } catch (err) {
      notify.fromError(err, "Failed to delete product.");
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Products</h2>
        <p className="page-subtitle">All marketplace products from every vendor store.</p>
      </div>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Total Products</p>
          <h3>{products.length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Active</p>
          <h3>{products.filter((p) => p.status === "active").length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Inactive</p>
          <h3>{products.filter((p) => p.status !== "active").length}</h3>
        </div>
      </div>

      <div className="search-bar">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search by name, brand, store..."
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button type="button" className="panel-btn secondary" onClick={load}>
          Refresh
        </button>
      </div>
      {loading ? <p className="muted">Loading products...</p> : null}

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Store</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((product) => (
              <tr key={product._id}>
                <td>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    {product.images?.[0]?.url ? (
                      <img
                        src={product.images[0].url}
                        alt=""
                        style={{ width: 44, height: 44, objectFit: "contain", borderRadius: 8 }}
                      />
                    ) : null}
                    <div>
                      <strong>{product.name}</strong>
                      <div className="muted">{product.brand || "—"}</div>
                    </div>
                  </div>
                </td>
                <td>{product.store?.storeName || "—"}</td>
                <td>{product.category?.name || "—"}</td>
                <td>₹{product.price}</td>
                <td>{product.stock}</td>
                <td>
                  <span className="status-chip">{product.status}</span>
                </td>
                <td className="row-actions">
                  <button type="button" className="panel-btn secondary" onClick={() => toggleStatus(product)}>
                    {product.status === "active" ? "Deactivate" : "Activate"}
                  </button>
                  <button type="button" className="panel-btn danger" onClick={() => removeProduct(product)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && filtered.length === 0 ? <p className="muted">No products found.</p> : null}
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

export default AdminProducts;
