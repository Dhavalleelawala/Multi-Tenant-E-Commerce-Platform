import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { productApi } from "../../api/services";
import Pagination from "../../components/Pagination";
import usePagination from "../../hooks/usePagination";
import "../../layouts/PanelLayout.css";
import { notify } from "../../utils/notify";

const StockAlerts = ({ scope = "admin" }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const response =
          scope === "vendor"
            ? await productApi.vendorList()
            : await productApi.list({});
        if (!active) return;
        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
        setProducts(list);
      } catch (err) {
        if (!active) return;
        notify.fromError(err, "Failed to load stock alerts.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [scope]);

  const alerts = useMemo(
    () =>
      products
        .filter((p) => Number(p.stock) <= 10)
        .sort((a, b) => Number(a.stock) - Number(b.stock)),
    [products]
  );

  const { pageItems, page, setPage, totalPages, totalItems, from, to } =
    usePagination(alerts, { pageSize: 10 });

  const outCount = alerts.filter((p) => Number(p.stock) <= 0).length;
  const lowCount = alerts.filter((p) => Number(p.stock) > 0).length;
  const inventoryPath =
    scope === "vendor" ? "/vendor/inventory" : "/admin/inventory";

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Stock Alerts</h2>
        <p className="page-subtitle">
          Products that are out of stock or running low (≤ 10 units).
        </p>
      </div>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Alert items</p>
          <h3>{alerts.length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Out of stock</p>
          <h3>{outCount}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Low stock</p>
          <h3>{lowCount}</h3>
        </div>
      </div>

      <p className="muted">
        Manage replenishment from <Link to={inventoryPath}>Inventory</Link>.
      </p>
      {loading ? <p className="muted">Checking stock...</p> : null}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Store</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((product) => {
              const stock = Number(product.stock) || 0;
              return (
                <tr key={product._id}>
                  <td>{product.name}</td>
                  <td>{stock}</td>
                  <td>
                    <span className="status-chip">
                      {stock <= 0 ? "Out of stock" : "Low stock"}
                    </span>
                  </td>
                  <td>
                    {product.store?.storeName ||
                      product.storeName ||
                      (scope === "vendor" ? "Your store" : "—")}
                  </td>
                </tr>
              );
            })}
            {!loading && alerts.length === 0 ? (
              <tr>
                <td colSpan={4}>All products have healthy stock levels.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        from={from}
        to={to}
        onPageChange={setPage}
      />
    </div>
  );
};

export default StockAlerts;
