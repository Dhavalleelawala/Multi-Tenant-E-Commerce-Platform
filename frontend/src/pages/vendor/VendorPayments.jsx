import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { orderApi, storeApi } from "../../api/services";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";
import "../../layouts/PanelLayout.css";
import { notify } from "../../utils/notify";
import { downloadOrderInvoice } from "../../utils/downloadOrderInvoice";
import { canDownloadInvoice } from "../../utils/canDownloadInvoice";

const VendorPayments = () => {
  const user = useSelector((state) => state.user.user);
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [invoiceId, setInvoiceId] = useState(null);

  async function load() {
    if (!user?.id) return;
    setLoading(true);
    try {
      const storeRes = await storeApi.getByVendor(user.id);
      const store = storeRes.data.data;
      const ordersRes = await orderApi.byStore(store._id);
      setOrders(ordersRes.data?.data || ordersRes.data || []);
    } catch (err) {
      notify.fromError(err, "Unable to load store payments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch(console.error);
  }, [user?.id]);

  const filtered = useMemo(() => {
    if (filter === "all") return orders;
    return orders.filter((order) => order.paymentStatus === filter);
  }, [orders, filter]);

  const paid = orders.filter((o) => o.paymentStatus === "Paid");
  const pending = orders.filter((o) => o.paymentStatus === "Pending");
  const paidTotal = paid.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(filtered, {
    pageSize: 10,
    resetKey: filter,
  });

  async function updatePayment(orderId, paymentStatus) {
    setUpdatingId(orderId);
    try {
      await orderApi.updatePayment(orderId, {
        paymentStatus,
        paymentNote:
          paymentStatus === "Paid"
            ? "Marked paid by vendor"
            : paymentStatus === "Refunded"
              ? "Refunded by vendor"
              : undefined,
      });
      await load();
    } catch (err) {
      notify.fromError(err, "Payment update failed");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Store Payments</h2>
        <p className="page-subtitle">
          Payment method, status, and settlement actions for your store orders.
        </p>
      </div>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Collected</p>
          <h3>₹{paidTotal}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Paid orders</p>
          <h3>{paid.length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Pending</p>
          <h3>{pending.length}</h3>
        </div>
      </div>

      <div className="search-bar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All payments</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>
        <button type="button" className="panel-btn secondary" onClick={load}>
          Refresh
        </button>
      </div>
      {loading ? <p className="muted">Loading payments...</p> : null}

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Payment ID</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((order) => (
              <tr key={order._id}>
                <td>
                  <div>{order.orderNumber || order._id.slice(-8)}</div>
                  <small className="muted">{order.orderStatus}</small>
                </td>
                <td>₹{order.totalAmount}</td>
                <td>{order.paymentMethod || "—"}</td>
                <td>
                  <span className="status-chip">{order.paymentStatus}</span>
                </td>
                <td>
                  <small className="muted">{order.paymentId || "—"}</small>
                </td>
                <td className="row-actions">
                  {canDownloadInvoice(order) ? (
                    <button
                      type="button"
                      className="panel-btn secondary"
                      disabled={invoiceId === order._id}
                      onClick={() =>
                        downloadOrderInvoice(order, {
                          onStart: () => setInvoiceId(order._id),
                          onDone: () => setInvoiceId(null),
                        })
                      }
                    >
                      {invoiceId === order._id ? "Invoice…" : "Invoice PDF"}
                    </button>
                  ) : null}
                  {order.paymentStatus === "Pending" ? (
                    <button
                      type="button"
                      className="panel-btn"
                      disabled={updatingId === order._id}
                      onClick={() => updatePayment(order._id, "Paid")}
                    >
                      Mark Paid
                    </button>
                  ) : null}
                  {order.paymentStatus === "Paid" ? (
                    <button
                      type="button"
                      className="panel-btn secondary"
                      disabled={updatingId === order._id}
                      onClick={() => updatePayment(order._id, "Refunded")}
                    >
                      Refund
                    </button>
                  ) : null}
                  {order.paymentStatus === "Pending" ? (
                    <button
                      type="button"
                      className="panel-btn secondary"
                      disabled={updatingId === order._id}
                      onClick={() => updatePayment(order._id, "Failed")}
                    >
                      Mark Failed
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && filtered.length === 0 ? (
          <p className="muted">No payment records for this store.</p>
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

export default VendorPayments;
