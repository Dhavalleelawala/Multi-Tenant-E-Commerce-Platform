import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { productApi } from "../../api/services";
import { addToCart } from "../../features/cart/cartSlice";

const CustomerProductDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [product, setProduct] = useState(null);

  useEffect(() => {
    productApi
      .getById(id)
      .then((res) => setProduct(res.data))
      .catch(console.error);
  }, [id]);

  if (!product) return <p className="muted">Loading product...</p>;

  return (
    <div className="stack-gap">
      <div className="entity-card">
        {product.images?.[0]?.url ? <img src={product.images[0].url} alt={product.name} /> : null}
        <h2 className="page-title">{product.name}</h2>
        <p className="page-subtitle">{product.description}</p>
        <p>Price: ₹{product.price}</p>
        <p>Stock: {product.stock}</p>
        <p>Store: {product.store?.storeName || "N/A"}</p>
        <div className="entity-actions">
          <button
            type="button"
            className="panel-btn"
            onClick={() =>
              dispatch(
                addToCart({
                  productId: product._id,
                  name: product.name,
                  price: product.price,
                  storeId: product.store?._id || product.store,
                  stock: product.stock,
                  image: product.images?.[0]?.url || null,
                })
              )
            }
          >
            Add to Cart
          </button>
          <Link className="panel-btn secondary" to="/customer/cart">
            Go to Cart
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CustomerProductDetail;
