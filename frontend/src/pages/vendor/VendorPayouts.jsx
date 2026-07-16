import { useEffect, useMemo, useState } from "react";
import { payoutApi } from "../../api/services";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";
import VendorRowActions from "../../components/vendor/VendorRowActions";
import "../../layouts/PanelLayout.css";
import { notify } from "../../utils/notify";
import { payoutStatusChipClass } from "../../utils/vendorStatus";

const EMPTY_FORM = {
  amount: "",
  method: "Bank",
  accountName: "",
  accountNumber: "",
  ifsc: "",
  upiId: "",
  note: "",
};

const VendorPayouts = () => {
  const [balance, setBalance] = useState(null);
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [cancelingId, setCancelingId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const [balRes, listRes] = await Promise.all([
        payoutApi.balance(),
        payoutApi.mine(),
      ]);
      setBalance(balRes.data?.data || null);
      setPayouts(listRes.data?.data || []);
    } catch (err) {
      notify.fromError(err, "Unable to load payouts.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch(console.error);
  }, []);

  const available = balance?.available || 0;

  const { pageItems, page, setPage, totalPages, totalItems, from, to } =
    usePagination(payouts, { pageSize: 8 });

  function onChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!Number.isFinite(amount) || amount < 1) {
      notify.error("Enter a valid amount.");
      return;
    }
    if (amount > available) {
      notify.error(`Amount exceeds available balance (₹${available}).`);
      return;
    }
    setSubmitting(true);
    try {
      await payoutApi.request({
        amount,
        method: form.method,
        accountName: form.accountName,
        accountNumber: form.accountNumber,
        ifsc: form.ifsc,
        upiId: form.upiId,
        note: form.note,
      });
      notify.success("Withdrawal request submitted.");
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      notify.fromError(err, "Withdrawal request failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function cancel(id) {
    setCancelingId(id);
    try {
      await payoutApi.cancel(id);
      notify.success("Request cancelled.");
      await load();
    } catch (err) {
      notify.fromError(err, "Unable to cancel request.");
    } finally {
      setCancelingId(null);
    }
  }

  const totalPaidOut = useMemo(
    () =>
      payouts
        .filter((p) => p.status === "Paid")
        .reduce((sum, p) => sum + (p.amount || 0), 0),
    [payouts]
  );

  return (
    <div className="stack-gap">
      <section className="vendor-hero">
        <div className="vendor-hero-row">
          <div className="vendor-hero-copy">
            <h2 className="page-title">Payouts</h2>
            <p className="page-subtitle">
              Withdraw your collected earnings — admin reviews and pays each request
            </p>
          </div>
          <div className="vendor-hero-actions">
            <button
              type="button"
              className="panel-btn secondary"
              onClick={load}
              disabled={loading}
            >
              Refresh
            </button>
          </div>
        </div>
      </section>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Available to withdraw</p>
          <h3>₹{available}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Total collected</p>
          <h3>₹{balance?.earned || 0}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Pending requests</p>
          <h3>₹{balance?.pending || 0}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Paid out</p>
          <h3>₹{totalPaidOut}</h3>
        </div>
      </div>

      <div className="table-card">
        <h3 className="page-subtitle" style={{ marginBottom: 12 }}>
          Request a withdrawal
        </h3>
        <form className="form-grid" onSubmit={submit}>
          <label className="form-field">
            <span>Amount (₹)</span>
            <input
              type="number"
              name="amount"
              min="1"
              max={available}
              value={form.amount}
              onChange={onChange}
              placeholder="0"
              required
            />
          </label>
          <label className="form-field">
            <span>Method</span>
            <select name="method" value={form.method} onChange={onChange}>
              <option value="Bank">Bank transfer</option>
              <option value="UPI">UPI</option>
            </select>
          </label>
          <label className="form-field">
            <span>Account holder name</span>
            <input
              type="text"
              name="accountName"
              value={form.accountName}
              onChange={onChange}
              placeholder="As per bank"
            />
          </label>

          {form.method === "Bank" ? (
            <>
              <label className="form-field">
                <span>Account number</span>
                <input
                  type="text"
                  name="accountNumber"
                  value={form.accountNumber}
                  onChange={onChange}
                  placeholder="Bank account number"
                  required
                />
              </label>
              <label className="form-field">
                <span>IFSC</span>
                <input
                  type="text"
                  name="ifsc"
                  value={form.ifsc}
                  onChange={onChange}
                  placeholder="IFSC code"
                  required
                />
              </label>
            </>
          ) : (
            <label className="form-field">
              <span>UPI ID</span>
              <input
                type="text"
                name="upiId"
                value={form.upiId}
                onChange={onChange}
                placeholder="name@bank"
                required
              />
            </label>
          )}

          <label className="form-field" style={{ gridColumn: "1 / -1" }}>
            <span>Note (optional)</span>
            <input
              type="text"
              name="note"
              value={form.note}
              onChange={onChange}
              placeholder="Anything the admin should know"
            />
          </label>

          <div style={{ gridColumn: "1 / -1" }}>
            <button
              type="submit"
              className="panel-btn"
              disabled={submitting || available < 1}
            >
              {submitting ? "Submitting…" : "Request withdrawal"}
            </button>
            {available < 1 ? (
              <span className="muted" style={{ marginLeft: 12 }}>
                No balance available to withdraw yet.
              </span>
            ) : null}
          </div>
        </form>
      </div>

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Requested</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Destination</th>
              <th>Status</th>
              <th>Reference</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((p) => (
              <tr key={p._id}>
                <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                <td>₹{p.amount}</td>
                <td>{p.method}</td>
                <td>
                  <small className="muted">
                    {p.method === "UPI"
                      ? p.upiId || "—"
                      : p.accountNumber
                        ? `${p.accountNumber} · ${p.ifsc}`
                        : "—"}
                  </small>
                </td>
                <td>
                  <span className={payoutStatusChipClass(p.status)}>
                    {p.status}
                  </span>
                  {p.status === "Rejected" && p.adminNote ? (
                    <div>
                      <small className="muted">{p.adminNote}</small>
                    </div>
                  ) : null}
                </td>
                <td>
                  <small className="muted">{p.reference || "—"}</small>
                </td>
                <td className="vendor-actions-cell">
                  <VendorRowActions
                    primary={
                      p.status === "Requested" ? (
                        <button
                          type="button"
                          className="panel-btn secondary"
                          disabled={cancelingId === p._id}
                          onClick={() => cancel(p._id)}
                        >
                          {cancelingId === p._id ? "…" : "Cancel"}
                        </button>
                      ) : null
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && payouts.length === 0 ? (
          <p className="muted">No withdrawal requests yet.</p>
        ) : null}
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

export default VendorPayouts;
