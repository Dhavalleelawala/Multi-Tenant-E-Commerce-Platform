import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { clearCart, removeFromCart, updateQuantity } from "../../features/cart/cartSlice";
import { orderApi } from "../../api/services";

const CustomerCart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const items = useSelector((state) => state.cart.items);
  const [message, setMessage] = useState("");

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  async function checkout() {
    setMessage("");

    if (!items.length) {
      setMessage("Cart is empty.");
      return;
    }

    const storeIds = [...new Set(items.map((item) => String(item.storeId)))];
    if (storeIds.length > 1) {
      setMessage("Checkout one store at a time. Remove items from other stores first.");
      return;
    }

    try {
      await orderApi.create({
        customerId: user.id,
        storeId: storeIds[0],
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        paymentStatus: "Pending",
      });

      dispatch(clearCart());
      setMessage("Order placed successfully.");
      navigate("/customer/orders");
    } catch (err) {
      setMessage(err.response?.data?.message || "Checkout failed.");
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Cart</h2>
        <p className="page-subtitle">Review items and place your order.</p>
      </div>

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Qty</th>
              <th>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.productId}>
                <td>{item.name}</td>
                <td>₹{item.price}</td>
                <td>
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
                    style={{ width: "70px" }}
                  />
                </td>
                <td>₹{item.price * item.quantity}</td>
                <td>
                  <button
                    type="button"
                    className="panel-btn danger"
                    onClick={() => dispatch(removeFromCart(item.productId))}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="entity-actions">
          <strong>Total: ₹{total}</strong>
          <button type="button" className="panel-btn" onClick={checkout}>
            Place Order
          </button>
        </div>
        {message ? <p className="muted">{message}</p> : null}
      </div>
    </div>
  );
};

export default CustomerCart;
