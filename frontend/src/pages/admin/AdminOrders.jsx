import { useEffect, useMemo, useState } from "react";
import { orderApi } from "../../api/services";
import Pagination from "../../components/Pagination";
import usePagination from "../../hooks/usePagination";
import "../../layouts/PanelLayout.css";
import { notify } from "../../utils/notify";
import { downloadOrderInvoice } from "../../utils/downloadOrderInvoice";
import { canDownloadInvoice } from "../../utils/canDownloadInvoice";

const STATUS_OPTIONS = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled", "Returned"];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [invoiceId, setInvoiceId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const response = await orderApi.listAll();
      setOrders(response.data?.data || []);
    } catch (err) {
      notify.fromError(err, "Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch(console.error);
  }, []);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((order) => order.orderStatus === statusFilter);
  }, [orders, statusFilter]);

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(filtered, {
    pageSize: 10,
    resetKey: statusFilter,
  });

  async function updateStatus(orderId, status) {
    try {
      await orderApi.updateStatus(orderId, status);
      notify.success(`Order updated to ${status}.`);
      await load();
    } catch (err) {
      notify.fromError(err, "Failed to update status.");
    }
  }

  async function removeOrder(order) {
    if (!window.confirm(`Delete order ${order.orderNumber || order._id}?`)) return;
    try {
      await orderApi.remove(order._id);
      notify.success("Order deleted.");
      await load();
    } catch (err) {
      notify.fromError(err, "Failed to delete order.");
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Orders</h2>
        <p className="page-subtitle">Platform-wide order lifecycle across all stores.</p>
      </div>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Total Orders</p>
          <h3>{orders.length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Pending</p>
          <h3>{orders.filter((o) => o.orderStatus === "Pending").length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Delivered</p>
          <h3>{orders.filter((o) => o.orderStatus === "Delivered").length}</h3>
        </div>
      </div>

      <div className="search-bar">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <button type="button" className="panel-btn secondary" onClick={load}>
          Refresh
        </button>
      </div>
      {loading ? <p className="muted">Loading orders...</p> : null}

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Store</th>
              <th>Total</th>
              <th>Method</th>
              <th>Payment status</th>
              <th>Order status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((order) => (
              <tr key={order._id}>
                <td>
                  <div className="table-stack">
                    <strong>{order.orderNumber || order._id.slice(-8)}</strong>
                    <span className="muted">
                      {order.createdAt ? new Date(order.createdAt).toLocaleString() : ""}
                    </span>
                  </div>
                </td>
                <td>
                  <div className="table-stack">
                    <span>
                      {order.customerId
                        ? `${order.customerId.firstName || ""} ${order.customerId.lastName || ""}`.trim() ||
                          order.customerId.email
                        : "—"}
                    </span>
                    {order.customerId?.email ? (
                      <span className="muted">{order.customerId.email}</span>
                    ) : null}
                  </div>
                </td>
                <td>{order.storeId?.storeName || "—"}</td>
                <td>₹{order.totalAmount}</td>
                <td>{order.paymentMethod || "—"}</td>
                <td>
                  <span
                    className={`status-chip status-chip--pay-${String(
                      order.paymentStatus || "pending"
                    )
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    {order.paymentStatus || "—"}
                  </span>
                </td>
                <td>
                  <span
                    className={`status-chip status-chip--order-${String(
                      order.orderStatus || "pending"
                    )
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    {order.orderStatus}
                  </span>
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
                  <select
                    defaultValue={order.orderStatus}
                    onChange={(e) => updateStatus(order._id, e.target.value)}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  <button type="button" className="panel-btn danger" onClick={() => removeOrder(order)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && filtered.length === 0 ? <p className="muted">No orders found.</p> : null}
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

export default AdminOrders;
