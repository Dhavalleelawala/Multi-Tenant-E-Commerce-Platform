import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../features/cart/cartSlice";
import { toggleWishlist } from "../../features/wishlist/wishlistSlice";
import { useRequireCustomerAuth } from "../../hooks/useRequireCustomerAuth";

const ProductCard = ({ product, storeId }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isCustomer, requireAuth } = useRequireCustomerAuth();
  const wished = useSelector((state) =>
    state.wishlist.items.some((item) => item.productId === product._id)
  );
  const image = product.images?.[0]?.url;
  const mrp = Math.round(Number(product.price) * 1.25) || product.price;
  const offer = Math.max(5, Math.round(((mrp - product.price) / mrp) * 100));
  const rating = (3.8 + ((product.name?.length || 0) % 12) / 10).toFixed(1);

  function handleAdd(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!requireAuth("Please login to add items to your cart.")) return;
    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        storeId: storeId || product.store?._id || product.store,
        stock: product.stock,
        image: image || null,
      })
    );
  }

  function handleWish(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!requireAuth("Please login to save items to your wishlist.")) return;
    dispatch(
      toggleWishlist({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: image || null,
        storeId: storeId || product.store?._id || product.store,
      })
    );
  }

  function handleLoginToBuy(event) {
    event.preventDefault();
    event.stopPropagation();
    navigate("/login", { state: { from: location } });
  }

  return (
    <Link className="shop-product-card" to={`/customer/products/${product._id}`}>
      {isCustomer ? (
        <button
          type="button"
          className={`shop-wish-btn ${wished ? "active" : ""}`}
          onClick={handleWish}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        >
          <i className={`${wished ? "fa-solid" : "fa-regular"} fa-heart`} aria-hidden="true" />
        </button>
      ) : null}
      {image ? (
        <img src={image} alt={product.name} loading="lazy" />
      ) : (
        <div className="shop-product-placeholder">No image</div>
      )}
      <h3>{product.name}</h3>
      <span className="shop-rating">
        <i className="fa-solid fa-star" aria-hidden="true" /> {rating}
      </span>
      <p className="shop-price">
        <span className="shop-mrp">₹{mrp}</span>₹{product.price}
      </p>
      <p className="shop-offer">{offer}% off</p>
      <div className="shop-card-actions">
        {isCustomer ? (
          <button type="button" className="shop-btn shop-btn-primary" onClick={handleAdd}>
            ADD TO CART
          </button>
        ) : (
          <button type="button" className="shop-btn shop-btn-outline" onClick={handleLoginToBuy}>
            LOGIN TO BUY
          </button>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
