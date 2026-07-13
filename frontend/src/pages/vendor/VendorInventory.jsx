import { useEffect, useState } from "react";
import { productApi } from "../../api/services";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";

const VendorInventory = () => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    productApi.vendorList().then((res) => setProducts(res.data || [])).catch(console.error);
  }, []);

  const lowStock = products.filter((item) => (item.stock || 0) <= 5);

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(products, {
    pageSize: 10,
  });

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Inventory</h2>
        <p className="page-subtitle">Monitor stock levels across your catalog.</p>
      </div>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Total SKUs</p>
          <h3>{products.length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Low Stock (≤ 5)</p>
          <h3>{lowStock.length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Total Units</p>
          <h3>{products.reduce((sum, item) => sum + (item.stock || 0), 0)}</h3>
        </div>
      </div>

      <div className="table-card">
        <h3>Stock List</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Stock</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((product) => (
              <tr key={product._id}>
                <td>{product.name}</td>
                <td>{product.sku || "-"}</td>
                <td>{product.stock}</td>
                <td>
                  <span className="status-chip">
                    {(product.stock || 0) <= 5 ? "Low" : "OK"}
                  </span>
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

export default VendorInventory;
