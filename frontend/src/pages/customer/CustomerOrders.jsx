import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { orderApi } from "../../api/services";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";
import { completeRazorpayPayment } from "../../utils/completeRazorpayPayment";

const CustomerOrders = () => {
  const user = useSelector((state) => state.user.user);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);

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
      } finally {
        if (active) setLoading(false);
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

  async function payNow(orderId) {
    setPayingId(orderId);
    try {
      const response = await orderApi.pay(orderId, "UPI");
      const order = response.data?.data;
      const razorpay = response.data?.razorpay;
      await completeRazorpayPayment({
        order,
        razorpay,
        user,
        description: `Pay for ${order?.orderNumber || "order"}`,
      });
      await reloadOrders();
      setMessage("Payment successful.");
    } catch (err) {
      alert(err.response?.data?.message || err.message || "Payment failed");
    } finally {
      setPayingId(null);
    }
  }

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(orders, {
    pageSize: 10,
  });

  return (
    <>
      <div className="shop-page-header">
        <h1 className="shop-page-title">My Orders</h1>
        <Link className="shop-btn shop-btn-outline" to="/customer/payments">
          Payment history
        </Link>
      </div>
      {message ? <p className="shop-muted">{message}</p> : null}

      {loading ? (
        <p className="shop-muted">Loading orders...</p>
      ) : !orders.length ? (
        <div className="shop-empty">
          <h2>No orders yet</h2>
          <p>When you place an order, it will show up here.</p>
          <Link className="shop-btn shop-btn-primary" to="/customer/products">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="shop-panel">
          <table className="shop-table">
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
              {pageItems.map((order) => {
                const canPay =
                  order.paymentStatus === "Pending" &&
                  !["Cancelled", "Returned"].includes(order.orderStatus);

                return (
                  <tr key={order._id}>
                    <td>
                      <strong>{order.orderNumber || order._id.slice(-8)}</strong>
                      <div className="shop-muted" style={{ fontSize: "0.8rem", marginTop: 4 }}>
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleString()
                          : ""}
                      </div>
                    </td>
                    <td>₹{order.totalAmount}</td>
                    <td>
                      <div>{order.paymentMethod || "—"}</div>
                      <span className="shop-chip" style={{ marginTop: 4 }}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span className="shop-chip">{order.orderStatus}</span>
                    </td>
                    <td style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      {canPay ? (
                        <button
                          type="button"
                          className="shop-btn shop-btn-primary"
                          style={{ padding: "8px 12px" }}
                          disabled={payingId === order._id}
                          onClick={() => payNow(order._id)}
                        >
                          {payingId === order._id ? "Paying..." : "Pay Now"}
                        </button>
                      ) : null}
                      {["Pending", "Confirmed"].includes(order.orderStatus) ? (
                        <button
                          type="button"
                          className="shop-btn shop-btn-ghost"
                          style={{ padding: "8px 12px" }}
                          onClick={() => cancel(order._id)}
                        >
                          Cancel
                        </button>
                      ) : null}
                      {order.orderStatus === "Delivered" ? (
                        <button
                          type="button"
                          className="shop-btn shop-btn-outline"
                          style={{ padding: "8px 12px" }}
                          onClick={() => returnOrder(order._id)}
                        >
                          Return
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Pagination
            variant="shop"
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            from={from}
            to={to}
            onPageChange={setPage}
          />
        </div>
      )}
    </>
  );
};

export default CustomerOrders;
