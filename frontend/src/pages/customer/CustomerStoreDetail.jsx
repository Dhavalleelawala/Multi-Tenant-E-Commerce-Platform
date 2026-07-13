import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { productApi, storeApi } from "../../api/services";
import { addToCart } from "../../features/cart/cartSlice";

const CustomerStoreDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    async function load() {
      const [storeRes, productsRes] = await Promise.all([
        storeApi.getById(id),
        productApi.list({ store: id, status: "active" }),
      ]);
      setStore(storeRes.data.data);
      setProducts(productsRes.data || []);
    }

    load().catch(console.error);
  }, [id]);

  if (!store) return <p className="muted">Loading store...</p>;

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">{store.storeName}</h2>
        <p className="page-subtitle">{store.description}</p>
      </div>

      <div className="card-grid">
        {products.map((product) => (
          <div className="entity-card" key={product._id}>
            {product.images?.[0]?.url ? <img src={product.images[0].url} alt={product.name} /> : null}
            <h3>{product.name}</h3>
            <p>₹{product.price}</p>
            <div className="entity-actions">
              <Link className="panel-btn secondary" to={`/customer/products/${product._id}`}>
                View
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
                      storeId: id,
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
    </div>
  );
};

export default CustomerStoreDetail;
