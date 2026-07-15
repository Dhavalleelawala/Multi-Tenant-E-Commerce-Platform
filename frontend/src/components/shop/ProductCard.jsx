import { Link, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "../../features/cart/cartSlice";
import { toggleWishlist } from "../../features/wishlist/wishlistSlice";
import { useRequireCustomerAuth } from "../../hooks/useRequireCustomerAuth";
import { getProductPricing, getProductRating } from "../../utils/productDisplay";
import StableProductImage from "./StableProductImage";

const ProductCard = ({ product, storeId, highlightDeal = false }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isCustomer, requireAuth } = useRequireCustomerAuth();
  const wished = useSelector((state) =>
    state.wishlist.items.some((item) => item.productId === product._id)
  );
  const image = product.images?.[0]?.url;
  const { price, mrp, offer } = getProductPricing(product);
  const { average, total } = getProductRating(product);

  function handleAdd(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!requireAuth("Please login to add items to your cart.")) return;
    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        price,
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
        price,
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
    <Link
      className="shop-product-card"
      to={`/customer/products/${product._id}`}
    >
      {offer ? (
        <span
          className={`shop-product-card-badge${highlightDeal && offer >= 25 ? " shop-product-card-badge--deal" : ""}`}
        >
          {offer}% OFF
        </span>
      ) : null}
      {isCustomer ? (
        <button
          type="button"
          className={`shop-product-wish ${wished ? "is-on" : ""}`}
          onClick={handleWish}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        >
          <i className={`${wished ? "fa-solid" : "fa-regular"} fa-heart`} aria-hidden="true" />
        </button>
      ) : null}

      <StableProductImage src={image} alt={product.name} className="shop-product-card-media" />

      <h3 className="shop-product-card-title">{product.name}</h3>
      <span className="shop-rating">
        <i className="fa-solid fa-star" aria-hidden="true" />{" "}
        {average ? average.toFixed(1) : "New"}
        {total ? <em className="shop-rating-count">({total})</em> : null}
      </span>
      <p className="shop-price">
        {mrp > price ? <span className="shop-mrp">₹{mrp}</span> : null}₹{price}
      </p>
      <div className="shop-product-card-actions">
        {isCustomer ? (
          <button
            type="button"
            className="shop-btn shop-btn-primary flex-1 py-2.5 px-2 text-[0.78rem]"
            onClick={handleAdd}
          >
            ADD TO CART
          </button>
        ) : (
          <button
            type="button"
            className="shop-btn shop-btn-outline flex-1 py-2.5 px-2 text-[0.78rem]"
            onClick={handleLoginToBuy}
          >
            LOGIN TO BUY
          </button>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
