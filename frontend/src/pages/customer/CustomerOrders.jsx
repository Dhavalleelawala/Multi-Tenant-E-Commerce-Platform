import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { orderApi } from "../../api/services";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";
import { completeRazorpayPayment } from "../../utils/completeRazorpayPayment";
import { downloadOrderInvoice } from "../../utils/downloadOrderInvoice";
import { canDownloadInvoice } from "../../utils/canDownloadInvoice";
import { notify } from "../../utils/notify";

const STATUS_FILTERS = [
  { id: "all", label: "All orders" },
  { id: "Pending", label: "Pending" },
  { id: "Confirmed", label: "Confirmed" },
  { id: "Shipped", label: "On the way" },
  { id: "Delivered", label: "Delivered" },
  { id: "Cancelled", label: "Cancelled" },
  { id: "Returned", label: "Returned" },
];

const STATUS_STEPS = ["Pending", "Confirmed", "Processing", "Shipped", "Delivered"];

const STATUS_COPY = {
  Pending: "Order placed — awaiting confirmation",
  Confirmed: "Seller confirmed your order",
  Processing: "Packing your items",
  Shipped: "Out for delivery / in transit",
  Delivered: "Delivered successfully",
  Cancelled: "This order was cancelled",
  Returned: "Return completed",
};

function formatMoney(n) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAddress(addr) {
  if (!addr) return "";
  return `${addr.addressLine}, ${addr.locality}, ${addr.city}, ${addr.state} - ${addr.pincode}`;
}

function productFromItem(item) {
  return item?.productId && typeof item.productId === "object" ? item.productId : null;
}

function productImage(product) {
  return product?.images?.[0]?.url || null;
}

function statusTone(status) {
  if (status === "Delivered") return "success";
  if (status === "Cancelled" || status === "Returned") return "danger";
  if (status === "Shipped" || status === "Processing") return "info";
  if (status === "Confirmed") return "ok";
  return "warn";
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    notify.success("Order ID copied");
  } catch {
    notify.error("Could not copy order ID");
  }
}

const CustomerOrders = () => {
  const user = useSelector((state) => state.user.user);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);
  const [invoiceId, setInvoiceId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState(null);

  async function load() {
    if (!user?.id) return;
    setLoading(true);
    try {
      const response = await orderApi.byCustomer(user.id);
      setOrders(response.data?.data || response.data || []);
    } catch (err) {
      notify.fromError(err, "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch(console.error);
  }, [user?.id]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (filter !== "all" && order.orderStatus !== filter) return false;
      if (!q) return true;

      const orderNo = String(order.orderNumber || "").toLowerCase();
      const id = String(order._id || "").toLowerCase();
      const storeName = String(order.storeId?.storeName || "").toLowerCase();
      const shipName = String(order.shippingAddress?.fullName || "").toLowerCase();
      const items = order.items || [];
      const productHit = items.some((item) => {
        const product = productFromItem(item);
        const name = String(product?.name || "").toLowerCase();
        const variant = String(item.variantLabel || "").toLowerCase();
        return name.includes(q) || variant.includes(q);
      });

      return (
        orderNo.includes(q) ||
        id.includes(q) ||
        storeName.includes(q) ||
        shipName.includes(q) ||
        productHit
      );
    });
  }, [orders, filter, query]);

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(
    filtered,
    { pageSize: 5, resetKey: `${filter}:${query}` }
  );

  async function cancel(orderId) {
    if (!window.confirm("Cancel this order?")) return;
    try {
      await orderApi.cancel(orderId);
      notify.success("Order cancelled.");
      await load();
    } catch (err) {
      notify.fromError(err, "Cancel failed");
    }
  }

  async function returnOrder(orderId) {
    if (
      !window.confirm(
        "Request a return? Any refund is handled by the store offline (not automatic)."
      )
    ) {
      return;
    }
    try {
      await orderApi.returnOrder(orderId);
      notify.success("Return requested — store will handle refund offline.");
      await load();
    } catch (err) {
      notify.fromError(err, "Return failed");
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
      notify.success("Payment successful.");
      await load();
    } catch (err) {
      notify.fromError(err, "Payment failed");
    } finally {
      setPayingId(null);
    }
  }

  async function downloadInvoice(order) {
    await downloadOrderInvoice(order, {
      onStart: () => setInvoiceId(order._id),
      onDone: () => setInvoiceId(null),
    });
  }

  return (
    <div className="co-page">
      <header className="co-header">
        <div>
          <h1>Your Orders</h1>
          <p>Track packages, manage returns, or tap Help for MultiAssist order support.</p>
        </div>
        <div className="co-header-actions">
          <Link className="shop-btn shop-btn-outline" to="/customer/account/addresses">
            Addresses
          </Link>
          <button
            type="button"
            className="shop-btn shop-btn-outline"
            onClick={() => {
              document.querySelector(".mc-chat-fab")?.click();
            }}
          >
            <i className="fa-solid fa-comments" aria-hidden="true" /> Ask MultiAssist
          </button>
          <Link className="shop-btn shop-btn-primary" to="/customer/products">
            Continue shopping
          </Link>
        </div>
      </header>

      <div className="co-toolbar">
        <label className="co-search">
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by order ID, product name, or store"
            aria-label="Search orders"
          />
          {query ? (
            <button type="button" className="co-search-clear" onClick={() => setQuery("")}>
              Clear
            </button>
          ) : null}
        </label>
      </div>

      <div className="co-filters" role="tablist" aria-label="Filter orders">
        {STATUS_FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            className={`co-filter ${filter === item.id ? "is-active" : ""}`}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="co-empty">
          <p>Loading your orders…</p>
        </div>
      ) : !orders.length ? (
        <div className="co-empty">
          <div className="co-empty-icon" aria-hidden="true">
            <i className="fa-solid fa-box-open" />
          </div>
          <h2>No orders yet</h2>
          <p>When you buy something, your products and tracking will appear here.</p>
          <Link className="shop-btn shop-btn-primary" to="/customer/products">
            Start shopping
          </Link>
        </div>
      ) : !filtered.length ? (
        <div className="co-empty">
          <h2>No matching orders</h2>
          <p>Try another order ID, product name, or status filter.</p>
          <button
            type="button"
            className="shop-btn shop-btn-outline"
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <p className="co-result-count">
            Showing {from}–{to} of {totalItems} order{totalItems === 1 ? "" : "s"}
          </p>

          <div className="co-list">
            {pageItems.map((order) => {
              const items = order.items || [];
              const canPay =
                order.paymentStatus === "Pending" &&
                !["Cancelled", "Returned"].includes(order.orderStatus);
              const canCancel = ["Pending", "Confirmed"].includes(order.orderStatus);
              const canReturn = order.orderStatus === "Delivered";
              const canInvoice = canDownloadInvoice(order);
              const expanded = expandedId === order._id;
              const stepIndex = STATUS_STEPS.indexOf(order.orderStatus);
              const ship = order.shippingAddress;
              const orderNo = order.orderNumber || String(order._id).slice(-8);
              const storeName = order.storeId?.storeName || "Store";

              return (
                <article className="co-card" key={order._id}>
                  <div className="co-card-head">
                    <div className="co-card-meta">
                      <div>
                        <span>ORDER PLACED</span>
                        <strong>{formatDate(order.createdAt)}</strong>
                      </div>
                      <div>
                        <span>TOTAL</span>
                        <strong>{formatMoney(order.totalAmount)}</strong>
                      </div>
                      <div>
                        <span>SHIP TO</span>
                        <strong>{ship?.fullName || "—"}</strong>
                      </div>
                      <div className="co-order-id-block">
                        <span>ORDER #</span>
                        <strong className="co-order-id">{orderNo}</strong>
                        <button
                          type="button"
                          className="co-link-btn"
                          onClick={() => copyText(orderNo)}
                        >
                          Copy ID
                        </button>
                      </div>
                    </div>
                    <div className="co-card-head-status">
                      <span className={`co-badge co-badge--${statusTone(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                      <p>{STATUS_COPY[order.orderStatus] || order.orderStatus}</p>
                      <small>
                        Sold by {storeName} · {order.paymentMethod || "—"} ·{" "}
                        {order.paymentStatus}
                      </small>
                    </div>
                  </div>

                  {!["Cancelled", "Returned"].includes(order.orderStatus) ? (
                    <div className="co-track" aria-label="Order progress">
                      {STATUS_STEPS.map((step, index) => {
                        const done = stepIndex >= index;
                        const current = stepIndex === index;
                        return (
                          <div
                            key={step}
                            className={`co-track-step ${done ? "is-done" : ""} ${
                              current ? "is-current" : ""
                            }`}
                          >
                            <i />
                            <span>{step}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}

                  <div className="co-products">
                    {items.length ? (
                      items.map((item) => {
                        const product = productFromItem(item);
                        const name = product?.name || "Product unavailable";
                        const image = productImage(product);
                        const productId = product?._id || item.productId;
                        const lineTotal = Number(item.price || 0) * Number(item.quantity || 0);

                        return (
                          <div className="co-product" key={item._id || `${productId}-${item.variantLabel}`}>
                            <Link
                              className="co-product-media"
                              to={productId ? `/customer/products/${productId}` : "/customer/products"}
                            >
                              {image ? (
                                <img src={image} alt={name} />
                              ) : (
                                <span>No image</span>
                              )}
                            </Link>
                            <div className="co-product-body">
                              <Link
                                className="co-product-title"
                                to={productId ? `/customer/products/${productId}` : "/customer/products"}
                              >
                                {name}
                              </Link>
                              {item.variantLabel ? (
                                <p className="co-product-variant">{item.variantLabel}</p>
                              ) : null}
                              <p className="co-product-price">
                                {formatMoney(item.price)} × {item.quantity} ={" "}
                                <strong>{formatMoney(lineTotal)}</strong>
                              </p>
                              <div className="co-product-links">
                                {productId ? (
                                  <Link to={`/customer/products/${productId}`}>View product</Link>
                                ) : null}
                                {productId ? (
                                  <Link to={`/customer/products/${productId}`}>Buy again</Link>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <p className="co-muted">Product details for this order are unavailable.</p>
                    )}
                  </div>

                  <div className="co-card-actions">
                    {canPay ? (
                      <button
                        type="button"
                        className="shop-btn shop-btn-primary"
                        disabled={payingId === order._id}
                        onClick={() => payNow(order._id)}
                      >
                        {payingId === order._id ? "Paying…" : "Pay now"}
                      </button>
                    ) : null}
                    {canInvoice ? (
                      <button
                        type="button"
                        className="shop-btn shop-btn-outline"
                        disabled={invoiceId === order._id}
                        onClick={() => downloadInvoice(order)}
                      >
                        <i className="fa-solid fa-file-pdf" aria-hidden="true" />{" "}
                        {invoiceId === order._id ? "…" : "Download invoice"}
                      </button>
                    ) : null}
                    {canCancel ? (
                      <button
                        type="button"
                        className="shop-btn shop-btn-ghost"
                        onClick={() => cancel(order._id)}
                      >
                        Cancel order
                      </button>
                    ) : null}
                    {canReturn ? (
                      <button
                        type="button"
                        className="shop-btn shop-btn-outline"
                        onClick={() => returnOrder(order._id)}
                      >
                        Return
                      </button>
                    ) : null}
                    <button
                      type="button"
                      className="shop-btn shop-btn-ghost"
                      onClick={() => setExpandedId(expanded ? null : order._id)}
                    >
                      {expanded ? "Hide delivery details" : "Delivery details"}
                    </button>
                  </div>

                  {expanded ? (
                    <div className="co-card-details">
                      <div>
                        <span>Order ID</span>
                        <strong>{orderNo}</strong>
                      </div>
                      <div>
                        <span>Payment</span>
                        <strong>
                          {order.paymentMethod} · {order.paymentStatus}
                        </strong>
                      </div>
                      {order.paymentId ? (
                        <div>
                          <span>Payment ID</span>
                          <strong>{order.paymentId}</strong>
                        </div>
                      ) : null}
                      <div>
                        <span>Store</span>
                        <strong>{storeName}</strong>
                      </div>
                      {ship ? (
                        <div className="co-card-details-full">
                          <span>Delivery address ({ship.addressType || "Home"})</span>
                          <strong>
                            {ship.fullName} · {ship.phone}
                            <br />
                            {formatAddress(ship)}
                          </strong>
                        </div>
                      ) : (
                        <div className="co-card-details-full">
                          <span>Delivery address</span>
                          <strong>Not available for this order</strong>
                        </div>
                      )}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>

          <Pagination
            variant="shop"
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            from={from}
            to={to}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
};

export default CustomerOrders;
