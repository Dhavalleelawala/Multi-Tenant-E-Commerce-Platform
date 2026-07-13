import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearCart, removeFromCart, updateQuantity } from "../../features/cart/cartSlice";
import { orderApi } from "../../api/services";
import { completeRazorpayPayment } from "../../utils/completeRazorpayPayment";

const PAYMENT_OPTIONS = [
  {
    id: "UPI",
    label: "UPI (Razorpay)",
    hint: "Pay securely via Razorpay UPI",
    icon: "fa-solid fa-building-columns",
  },
  {
    id: "Card",
    label: "Credit / Debit Card",
    hint: "Visa, Mastercard, RuPay via Razorpay",
    icon: "fa-solid fa-credit-card",
  },
  {
    id: "NetBanking",
    label: "Net Banking",
    hint: "All major banks via Razorpay",
    icon: "fa-solid fa-globe",
  },
  {
    id: "Wallet",
    label: "Wallet",
    hint: "Pay with wallets via Razorpay",
    icon: "fa-solid fa-wallet",
  },
  {
    id: "COD",
    label: "Cash on Delivery",
    hint: "Pay when you receive the order",
    icon: "fa-solid fa-money-bill",
  },
];

const CustomerCart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const items = useSelector((state) => state.cart.items);
  const [message, setMessage] = useState("");
  const [placing, setPlacing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("UPI");

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  async function checkout() {
    setMessage("");

    if (!items.length) {
      setMessage("Your cart is empty.");
      return;
    }

    const storeIds = [...new Set(items.map((item) => String(item.storeId)))];
    if (storeIds.length > 1) {
      setMessage("Checkout one store at a time. Remove items from other stores first.");
      return;
    }

    setPlacing(true);
    try {
      const response = await orderApi.create({
        customerId: user.id,
        storeId: storeIds[0],
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        paymentMethod,
      });

      const order = response.data?.data;
      const razorpay = response.data?.razorpay;

      if (paymentMethod === "COD") {
        dispatch(clearCart());
        navigate("/customer/orders");
        return;
      }

      await completeRazorpayPayment({
        order,
        razorpay,
        user,
        description: `Pay ₹${total} for ${order.orderNumber}`,
      });

      dispatch(clearCart());
      navigate("/customer/payments");
    } catch (err) {
      setMessage(
        err.response?.data?.message || err.message || "Checkout failed."
      );
    } finally {
      setPlacing(false);
    }
  }

  if (!items.length) {
    return (
      <div className="shop-empty">
        <h2>Your cart is empty</h2>
        <p>Add products from the catalog to place an order.</p>
        <Link className="shop-btn shop-btn-primary" to="/customer/products">
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="shop-page-title">My Cart ({items.length})</h1>

      <div className="shop-cart-layout">
        <div className="shop-cart-list">
          {items.map((item) => (
            <div className="shop-cart-item" key={item.productId}>
              {item.image ? (
                <img src={item.image} alt={item.name} />
              ) : (
                <div className="shop-cart-thumb">No image</div>
              )}
              <div>
                <Link
                  to={`/customer/products/${item.productId}`}
                  style={{ color: "inherit", textDecoration: "none" }}
                >
                  <strong>{item.name}</strong>
                </Link>
                <p className="shop-price" style={{ marginTop: 8 }}>
                  ₹{item.price}
                </p>
                <div className="shop-qty">
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        updateQuantity({
                          productId: item.productId,
                          quantity: item.quantity - 1,
                        })
                      )
                    }
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(event) =>
                      dispatch(
                        updateQuantity({
                          productId: item.productId,
                          quantity: Number(event.target.value),
                        })
                      )
                    }
                  />
                  <button
                    type="button"
                    onClick={() =>
                      dispatch(
                        updateQuantity({
                          productId: item.productId,
                          quantity: item.quantity + 1,
                        })
                      )
                    }
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="shop-btn shop-btn-ghost"
                  style={{ marginTop: 12, padding: "8px 12px" }}
                  onClick={() => dispatch(removeFromCart(item.productId))}
                >
                  Remove
                </button>
              </div>
              <div>
                <strong>₹{item.price * item.quantity}</strong>
              </div>
            </div>
          ))}

          <div className="shop-panel shop-payment-box">
            <h2 className="shop-section-heading">Payment Options</h2>
            <p className="shop-muted" style={{ marginBottom: 12 }}>
              Online options open Razorpay secure checkout. COD does not charge now.
            </p>
            <div className="shop-payment-options">
              {PAYMENT_OPTIONS.map((option) => (
                <label
                  key={option.id}
                  className={`shop-payment-option${
                    paymentMethod === option.id ? " is-selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={option.id}
                    checked={paymentMethod === option.id}
                    onChange={() => setPaymentMethod(option.id)}
                  />
                  <i className={option.icon} aria-hidden="true" />
                  <span>
                    <strong>{option.label}</strong>
                    <small>{option.hint}</small>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <aside className="shop-cart-summary">
          <h2 style={{ margin: "0 0 12px", fontSize: "1rem", color: "#878787" }}>
            PRICE DETAILS
          </h2>
          <div className="shop-summary-row">
            <span>Price ({items.length} items)</span>
            <span>₹{total}</span>
          </div>
          <div className="shop-summary-row">
            <span>Delivery Charges</span>
            <span style={{ color: "#388e3c" }}>FREE</span>
          </div>
          <div className="shop-summary-row">
            <span>Payment</span>
            <span>{paymentMethod === "COD" ? "COD" : "Razorpay"}</span>
          </div>
          <div className="shop-summary-row shop-summary-total">
            <span>Total Amount</span>
            <span>₹{total}</span>
          </div>
          <button
            type="button"
            className="shop-btn shop-btn-primary"
            style={{ width: "100%", marginTop: 16 }}
            onClick={checkout}
            disabled={placing}
          >
            {placing
              ? "Processing..."
              : paymentMethod === "COD"
                ? "PLACE ORDER"
                : `PAY ₹${total} WITH RAZORPAY`}
          </button>
          {message ? (
            <p className="shop-muted" style={{ marginTop: 12 }}>
              {message}
            </p>
          ) : null}
        </aside>
      </div>
    </>
  );
};

export default CustomerCart;
