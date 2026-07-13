import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { orderApi } from "../../api/services";

const CustomerOrders = () => {
  const user = useSelector((state) => state.user.user);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      if (!user?.id) return;
      try {
        const response = await orderApi.byCustomer(user.id);
        if (!active) return;
        setOrders(response.data?.data || response.data || []);
      } catch (err) {
        if (!active) return;
        setMessage(err.response?.data?.message || "Unable to load orders.");
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [user?.id]);

  async function reloadOrders() {
    const response = await orderApi.byCustomer(user.id);
    setOrders(response.data?.data || response.data || []);
  }

  async function cancel(orderId) {
    try {
      await orderApi.cancel(orderId);
      await reloadOrders();
    } catch (err) {
      alert(err.response?.data?.message || "Cancel failed");
    }
  }

  async function returnOrder(orderId) {
    try {
      await orderApi.returnOrder(orderId);
      await reloadOrders();
    } catch (err) {
      alert(err.response?.data?.message || "Return failed");
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">My Orders</h2>
        <p className="page-subtitle">Track, cancel, or return your orders.</p>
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
                  {["Pending", "Confirmed"].includes(order.orderStatus) ? (
                    <button type="button" className="panel-btn danger" onClick={() => cancel(order._id)}>
                      Cancel
                    </button>
                  ) : null}
                  {order.orderStatus === "Delivered" ? (
                    <button type="button" className="panel-btn secondary" onClick={() => returnOrder(order._id)}>
                      Return
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomerOrders;
