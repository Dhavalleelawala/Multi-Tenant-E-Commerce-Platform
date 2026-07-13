import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { productApi } from "../../api/services";
import { addToCart } from "../../features/cart/cartSlice";

const CustomerProducts = () => {
  const dispatch = useDispatch();
  const [keyword, setKeyword] = useState("");
  const [products, setProducts] = useState([]);

  async function load(search = "") {
    if (search.trim()) {
      const response = await productApi.search(search.trim());
      setProducts(response.data || []);
      return;
    }

    const response = await productApi.list({ status: "active" });
    setProducts(response.data || []);
  }

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        const response = await productApi.list({ status: "active" });
        if (!active) return;
        setProducts(response.data || []);
      } catch (err) {
        console.error(err);
      }
    }

    loadProducts();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Products</h2>
        <p className="page-subtitle">Search and shop the full catalog.</p>
      </div>

      <form
        className="search-bar"
        onSubmit={(event) => {
          event.preventDefault();
          load(keyword).catch(console.error);
        }}
      >
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Search products..."
        />
        <button className="panel-btn" type="submit">
          Search
        </button>
      </form>

      <div className="card-grid">
        {products.map((product) => (
          <div className="entity-card" key={product._id}>
            {product.images?.[0]?.url ? <img src={product.images[0].url} alt={product.name} /> : null}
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
    </div>
  );
};

export default CustomerProducts;
