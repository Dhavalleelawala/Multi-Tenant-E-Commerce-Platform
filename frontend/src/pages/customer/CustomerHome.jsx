import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { productApi, storeApi } from "../../api/services";
import { addToCart } from "../../features/cart/cartSlice";

const CustomerHome = () => {
  const dispatch = useDispatch();
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    async function load() {
      const [storesRes, productsRes] = await Promise.all([
        storeApi.list(),
        productApi.list({ status: "active" }),
      ]);
      setStores((storesRes.data.data || []).slice(0, 4));
      setProducts((productsRes.data || []).slice(0, 8));
    }

    load().catch(console.error);
  }, []);

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Customer Shop</h2>
        <p className="page-subtitle">Browse stores and products across the marketplace.</p>
      </div>

      <section className="stack-gap">
        <h3>Featured Stores</h3>
        <div className="card-grid">
          {stores.map((store) => (
            <div className="entity-card" key={store._id}>
              <h3>{store.storeName}</h3>
              <p>{store.description}</p>
              <Link className="panel-btn" to={`/customer/stores/${store._id}`}>
                Visit Store
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="stack-gap">
        <h3>Popular Products</h3>
        <div className="card-grid">
          {products.map((product) => (
            <div className="entity-card" key={product._id}>
              {product.images?.[0]?.url ? (
                <img src={product.images[0].url} alt={product.name} />
              ) : (
                <div className="muted">No image</div>
              )}
              <h3>{product.name}</h3>
              <p>₹{product.price} · Stock {product.stock}</p>
              <div className="entity-actions">
                <Link className="panel-btn secondary" to={`/customer/products/${product._id}`}>
                  Details
                </Link>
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
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CustomerHome;
