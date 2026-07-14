import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { orderApi, storeApi } from "../../api/services";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";
import { notify } from "../../utils/notify";
import { downloadOrderInvoice } from "../../utils/downloadOrderInvoice";
import { canDownloadInvoice } from "../../utils/canDownloadInvoice";

const nextStatuses = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Processing", "Cancelled"],
  Processing: ["Shipped"],
  Shipped: ["Delivered"],
  Delivered: ["Returned"],
};

function statusTone(status) {
  const key = String(status || "").toLowerCase();
  if (["delivered", "paid", "confirmed"].includes(key)) return "success";
  if (["cancelled", "refunded"].includes(key)) return "danger";
  if (["pending", "processing", "returned"].includes(key)) return "warning";
  if (["shipped"].includes(key)) return "muted";
  return "muted";
}

function money(n) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

const VendorOrders = () => {
  const user = useSelector((state) => state.user.user);
  const [orders, setOrders] = useState([]);
  const [invoiceId, setInvoiceId] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const storeRes = await storeApi.getByVendor(user.id);
        if (!active) return;
        const store = storeRes.data.data;
        const ordersRes = await orderApi.byStore(store._id);
        if (!active) return;
        setOrders(ordersRes.data?.data || ordersRes.data || []);
      } catch (err) {
        if (!active) return;
        notify.fromError(err, "Unable to load store orders.");
      }
    }

    if (user?.id) load();
    return () => {
      active = false;
    };
  }, [user?.id]);

  async function reloadOrders() {
    const storeRes = await storeApi.getByVendor(user.id);
    const store = storeRes.data.data;
    const ordersRes = await orderApi.byStore(store._id);
    setOrders(ordersRes.data?.data || ordersRes.data || []);
  }

  async function changeStatus(orderId, status) {
    try {
      await orderApi.updateStatus(orderId, status);
      await reloadOrders();
    } catch (err) {
      notify.fromError(err, "Status update failed");
    }
  }

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(orders, {
    pageSize: 10,
  });

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Store Orders</h2>
        <p className="page-subtitle">Track and update fulfillment status.</p>
      </div>

      <div className="table-card">
        <table className="data-table data-table--orders">
          <thead>
            <tr>
              <th>Order</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!pageItems.length ? (
              <tr>
                <td colSpan={5} className="muted">
                  No orders yet.
                </td>
              </tr>
            ) : null}
            {pageItems.map((order) => {
              const actions = nextStatuses[order.orderStatus] || [];
              const showInvoice = canDownloadInvoice(order);
              return (
                <tr key={order._id}>
                  <td>
                    <div className="table-stack">
                      <strong className="table-order-id">
                        {order.orderNumber || order._id}
                      </strong>
                      {order.createdAt ? (
                        <span className="muted">
                          {new Date(order.createdAt).toLocaleString("en-IN")}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td className="table-num">{money(order.totalAmount)}</td>
                  <td>
                    <div className="table-stack">
                      <span>{order.paymentMethod || "—"}</span>
                      <span
                        className={`status-chip status-chip--${statusTone(
                          order.paymentStatus
                        )}`}
                      >
                        {order.paymentStatus || "—"}
                      </span>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`status-chip status-chip--${statusTone(
                        order.orderStatus
                      )}`}
                    >
                      {order.orderStatus || "—"}
                    </span>
                  </td>
                  <td className="row-actions">
                    {showInvoice ? (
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
                    {actions.map((status) => (
                      <button
                        key={status}
                        type="button"
                        className="panel-btn secondary"
                        onClick={() => changeStatus(order._id, status)}
                      >
                        {status}
                      </button>
                    ))}
                    {!showInvoice && !actions.length ? (
                      <span className="muted">No actions</span>
                    ) : null}
                  </td>
                </tr>
              );
            })}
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

export default VendorOrders;
