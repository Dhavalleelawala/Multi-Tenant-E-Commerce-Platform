import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import Pagination from "../../components/Pagination";
import usePagination from "../../hooks/usePagination";
import "../../layouts/PanelLayout.css";
import { notify } from "../../utils/notify";

function storageKey(ownerId, role) {
  return `multicommerce_coupons_${role}_${ownerId || "guest"}`;
}

const emptyForm = {
  code: "",
  discountPercent: 10,
  minOrder: 0,
  expiresAt: "",
};

const CouponsManager = ({ role = "vendor" }) => {
  const user = useSelector((state) => state.user.user);
  const ownerId = user?.id || user?._id;
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey(ownerId, role));
      setCoupons(raw ? JSON.parse(raw) : []);
    } catch {
      setCoupons([]);
    }
  }, [ownerId, role]);

  function persist(next) {
    setCoupons(next);
    localStorage.setItem(storageKey(ownerId, role), JSON.stringify(next));
  }

  function handleCreate(e) {
    e.preventDefault();
    const code = form.code.trim().toUpperCase();
    if (!code) return;
    if (coupons.some((c) => c.code === code)) {
      notify.warning("Coupon code already exists.");
      return;
    }
    const next = [
      {
        id: `${Date.now()}`,
        code,
        discountPercent: Number(form.discountPercent) || 0,
        minOrder: Number(form.minOrder) || 0,
        expiresAt: form.expiresAt || null,
        active: true,
        createdAt: new Date().toISOString(),
      },
      ...coupons,
    ];
    persist(next);
    setForm(emptyForm);
    notify.success("Coupon saved for your store campaigns.");
  }

  function toggle(coupon) {
    persist(
      coupons.map((c) =>
        c.id === coupon.id ? { ...c, active: !c.active } : c
      )
    );
  }

  function remove(coupon) {
    if (!window.confirm(`Delete coupon ${coupon.code}?`)) return;
    persist(coupons.filter((c) => c.id !== coupon.id));
  }

  const { pageItems, page, setPage, totalPages, totalItems, from, to } =
    usePagination(coupons, { pageSize: 8 });

  const activeCount = useMemo(
    () => coupons.filter((c) => c.active).length,
    [coupons]
  );

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Coupons & Offers</h2>
        <p className="page-subtitle">
          Create discount codes to boost conversions during campaigns and festivals.
        </p>
      </div>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Total coupons</p>
          <h3>{coupons.length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Active</p>
          <h3>{activeCount}</h3>
        </div>
      </div>

      <div className="form-card">
        <h3>Create coupon</h3>
        <form className="stack-gap" onSubmit={handleCreate}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: 12,
            }}
          >
            <input
              placeholder="CODE"
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
              required
            />
            <input
              type="number"
              min="1"
              max="90"
              placeholder="Discount %"
              value={form.discountPercent}
              onChange={(e) =>
                setForm((p) => ({ ...p, discountPercent: e.target.value }))
              }
              required
            />
            <input
              type="number"
              min="0"
              placeholder="Min order (₹)"
              value={form.minOrder}
              onChange={(e) => setForm((p) => ({ ...p, minOrder: e.target.value }))}
            />
            <input
              type="date"
              value={form.expiresAt}
              onChange={(e) =>
                setForm((p) => ({ ...p, expiresAt: e.target.value }))
              }
            />
          </div>
          <button type="submit" className="panel-btn">
            Save Coupon
          </button>
        </form>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Discount</th>
              <th>Min order</th>
              <th>Expires</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((coupon) => (
              <tr key={coupon.id}>
                <td>
                  <strong>{coupon.code}</strong>
                </td>
                <td>{coupon.discountPercent}%</td>
                <td>₹{coupon.minOrder}</td>
                <td>{coupon.expiresAt || "—"}</td>
                <td>{coupon.active ? "Active" : "Paused"}</td>
                <td style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="panel-btn secondary"
                    onClick={() => toggle(coupon)}
                  >
                    {coupon.active ? "Pause" : "Activate"}
                  </button>
                  <button
                    type="button"
                    className="panel-btn danger"
                    onClick={() => remove(coupon)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {coupons.length === 0 ? (
              <tr>
                <td colSpan={6}>No coupons yet. Create your first offer above.</td>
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

export default CouponsManager;
