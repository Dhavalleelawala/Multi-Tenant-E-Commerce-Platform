import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { productApi } from "../../api/services";
import { addToCart } from "../../features/cart/cartSlice";
import { toggleWishlist } from "../../features/wishlist/wishlistSlice";
import { useRequireCustomerAuth } from "../../hooks/useRequireCustomerAuth";

const CustomerProductDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isCustomer, requireAuth } = useRequireCustomerAuth();
  const [product, setProduct] = useState(null);
  const wished = useSelector((state) =>
    state.wishlist.items.some((item) => item.productId === id)
  );

  useEffect(() => {
    productApi
      .getById(id)
      .then((res) => setProduct(res.data?.data || res.data))
      .catch(console.error);
  }, [id]);

  if (!product) {
    return <p className="shop-muted">Loading product...</p>;
  }

  const image = product.images?.[0]?.url;
  const mrp = Math.round(Number(product.price) * 1.25) || product.price;
  const offer = Math.max(5, Math.round(((mrp - product.price) / mrp) * 100));
  const storeId = product.store?._id || product.store;

  function addItem() {
    if (!requireAuth("Please login to add items to your cart.")) return false;
    dispatch(
      addToCart({
        productId: product._id,
        name: product.name,
        price: product.price,
        storeId,
        stock: product.stock,
        image: image || null,
      })
    );
    return true;
  }

  function wishItem() {
    if (!requireAuth("Please login to save items to your wishlist.")) return;
    dispatch(
      toggleWishlist({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: image || null,
        storeId,
      })
    );
  }

  return (
    <div className="shop-detail">
      <div className="shop-detail-media">
        {image ? (
          <img src={image} alt={product.name} />
        ) : (
          <div className="shop-detail-placeholder">No image available</div>
        )}
      </div>

      <div>
        <p className="shop-muted" style={{ margin: "0 0 8px" }}>
          {product.store?.storeName || "Marketplace"}
          {product.category?.name ? ` · ${product.category.name}` : ""}
        </p>
        <h1>{product.name}</h1>
        <span className="shop-rating">
          <i className="fa-solid fa-star" aria-hidden="true" /> 4.2
        </span>
        <p className="shop-price">
          <span className="shop-mrp">₹{mrp}</span>₹{product.price}
        </p>
        <p className="shop-offer">{offer}% off · Special price</p>
        <p className="shop-detail-desc">
          {product.description || "No description provided for this product."}
        </p>
        <p className="shop-muted">
          Availability: {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
        </p>

        {!isCustomer ? (
          <p className="shop-muted" style={{ marginTop: 12 }}>
            You can view this product now. Login as a customer to add it to cart and checkout.
          </p>
        ) : null}

        <div className="shop-detail-actions">
          {isCustomer ? (
            <>
              <button
                type="button"
                className="shop-btn shop-btn-yellow"
                disabled={!product.stock}
                onClick={() => {
                  if (addItem()) navigate("/customer/cart");
                }}
              >
                BUY NOW
              </button>
              <button
                type="button"
                className="shop-btn shop-btn-primary"
                disabled={!product.stock}
                onClick={addItem}
              >
                ADD TO CART
              </button>
              <button type="button" className="shop-btn shop-btn-outline" onClick={wishItem}>
                <i className={`${wished ? "fa-solid" : "fa-regular"} fa-heart`} aria-hidden="true" />{" "}
                {wished ? "WISHLISTED" : "WISHLIST"}
              </button>
              {storeId ? (
                <Link className="shop-btn shop-btn-ghost" to={`/customer/stores/${storeId}`}>
                  Visit Store
                </Link>
              ) : null}
            </>
          ) : (
            <>
              <Link
                className="shop-btn shop-btn-primary"
                to="/login"
                state={{ from: location }}
              >
                LOGIN TO BUY
              </Link>
              <Link className="shop-btn shop-btn-outline" to="/register">
                CREATE ACCOUNT
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerProductDetail;
