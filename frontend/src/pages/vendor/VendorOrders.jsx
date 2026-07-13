import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { orderApi, storeApi } from "../../api/services";

const nextStatuses = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Processing", "Cancelled"],
  Processing: ["Shipped"],
  Shipped: ["Delivered"],
  Delivered: ["Returned"],
};

const VendorOrders = () => {
  const user = useSelector((state) => state.user.user);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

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
        setMessage(err.response?.data?.message || "Unable to load store orders.");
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
      alert(err.response?.data?.message || "Status update failed");
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Store Orders</h2>
        <p className="page-subtitle">Track and update fulfillment status.</p>
      </div>

      {message ? <p className="muted">{message}</p> : null}

      <div className="table-card">
        <table className="data-table">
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
            {orders.map((order) => (
              <tr key={order._id}>
                <td>{order.orderNumber || order._id}</td>
                <td>₹{order.totalAmount}</td>
                <td>{order.paymentStatus}</td>
                <td>
                  <span className="status-chip">{order.orderStatus}</span>
                </td>
                <td className="row-actions">
                  {(nextStatuses[order.orderStatus] || []).map((status) => (
                    <button
                      key={status}
                      type="button"
                      className="panel-btn secondary"
                      onClick={() => changeStatus(order._id, status)}
                    >
                      {status}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VendorOrders;
