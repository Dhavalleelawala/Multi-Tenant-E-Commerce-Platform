import { useEffect, useMemo, useState } from "react";
import { storeApi } from "../../api/services";
import Pagination from "../../components/Pagination";
import usePagination from "../../hooks/usePagination";
import "../../layouts/PanelLayout.css";
import { notify } from "../../utils/notify";

const AdminStores = () => {
  const [stores, setStores] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const response = await storeApi.list();
      setStores(response.data?.data || []);
    } catch (err) {
      notify.fromError(err, "Failed to load stores.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch(console.error);
  }, []);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return stores;
    return stores.filter((store) => {
      const vendor = store.vendorId;
      const vendorName = `${vendor?.firstName || ""} ${vendor?.lastName || ""}`.toLowerCase();
      return (
        store.storeName?.toLowerCase().includes(q) ||
        store.email?.toLowerCase().includes(q) ||
        vendor?.email?.toLowerCase().includes(q) ||
        vendorName.includes(q)
      );
    });
  }, [stores, keyword]);

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(filtered, {
    pageSize: 10,
    resetKey: keyword,
  });

  async function toggleStore(store) {
    try {
      await storeApi.update(store._id, { isActive: !store.isActive });
      notify.success(`${store.storeName} marked as ${!store.isActive ? "active" : "inactive"}.`);
      await load();
    } catch (err) {
      notify.fromError(err, "Failed to update store.");
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Stores & Vendors</h2>
        <p className="page-subtitle">All vendor stores and linked vendor account details.</p>
      </div>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Total Stores</p>
          <h3>{stores.length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Active Stores</p>
          <h3>{stores.filter((s) => s.isActive !== false).length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Inactive Stores</p>
          <h3>{stores.filter((s) => s.isActive === false).length}</h3>
        </div>
      </div>

      <div className="search-bar">
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search store or vendor..."
        />
        <button type="button" className="panel-btn secondary" onClick={load}>
          Refresh
        </button>
      </div>
      {loading ? <p className="muted">Loading stores...</p> : null}

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Store</th>
              <th>Vendor</th>
              <th>Contact</th>
              <th>Address</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((store) => {
              const vendor = store.vendorId;
              return (
                <tr key={store._id}>
                  <td>
                    <strong>{store.storeName}</strong>
                    <div className="muted">{store.description}</div>
                  </td>
                  <td>
                    {vendor ? (
                      <>
                        <div>
                          {vendor.firstName} {vendor.lastName}
                        </div>
                        <div className="muted">{vendor.email}</div>
                        <span className="status-chip">{vendor.role}</span>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    <div>{store.email}</div>
                    <div className="muted">{store.phone}</div>
                  </td>
                  <td>{store.address}</td>
                  <td>
                    <span className="status-chip">
                      {store.isActive === false ? "Inactive" : "Active"}
                    </span>
                  </td>
                  <td className="row-actions">
                    <button
                      type="button"
                      className={store.isActive === false ? "panel-btn" : "panel-btn danger"}
                      onClick={() => toggleStore(store)}
                    >
                      {store.isActive === false ? "Activate" : "Deactivate"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!loading && filtered.length === 0 ? <p className="muted">No stores found.</p> : null}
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

export default AdminStores;
