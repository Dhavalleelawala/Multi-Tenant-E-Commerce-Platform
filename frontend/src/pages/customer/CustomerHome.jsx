import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { productApi, storeApi } from "../../api/services";
import ProductCard from "../../components/shop/ProductCard";
import { useRequireCustomerAuth } from "../../hooks/useRequireCustomerAuth";

const CustomerHome = () => {
  const { isCustomer } = useRequireCustomerAuth();
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const productsRes = await productApi.list({ status: "active" });
        if (!active) return;
        setProducts(productsRes.data || []);

        if (isCustomer) {
          const storesRes = await storeApi.list();
          if (!active) return;
          setStores((storesRes.data.data || []).slice(0, 6));
        } else {
          setStores([]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [isCustomer]);

  const deals = products.slice(0, 8);

  const byCategory = useMemo(() => {
    const map = new Map();
    for (const product of products) {
      const cat = product.category;
      if (!cat?._id) continue;
      const key = cat._id;
      if (!map.has(key)) {
        map.set(key, { category: cat, items: [] });
      }
      const bucket = map.get(key);
      if (bucket.items.length < 8) bucket.items.push(product);
    }
    return [...map.values()];
  }, [products]);

  return (
    <>
      <section className="shop-banner">
        <div>
          <h1>Big Billion Style Deals</h1>
          <p>
            {isCustomer
              ? "Top brands. Huge discounts. Shop by category across the marketplace."
              : "Browse products freely. Login to add to cart, checkout, and manage your orders."}
          </p>
          <div className="shop-banner-cta">
            <Link className="shop-btn shop-btn-primary" to="/customer/products">
              View Products
            </Link>
            {isCustomer ? (
              <Link className="shop-btn shop-btn-yellow" to="/customer/stores">
                Browse Stores
              </Link>
            ) : (
              <Link className="shop-btn shop-btn-yellow" to="/login" state={{ from: { pathname: "/customer" } }}>
                Login to Shop
              </Link>
            )}
          </div>
        </div>
      </section>

      {isCustomer ? (
        <section className="shop-section">
          <div className="shop-section-head">
            <h2>Top Stores</h2>
            <Link to="/customer/stores">VIEW ALL</Link>
          </div>
          <div className="shop-store-strip">
            {stores.map((store) => (
              <Link
                className="shop-store-card"
                key={store._id}
                to={`/customer/stores/${store._id}`}
              >
                <h3>{store.storeName}</h3>
                <p>{store.description || "Shop from this vendor store"}</p>
              </Link>
            ))}
            {!loading && !stores.length ? (
              <p className="shop-muted" style={{ padding: "8px 4px" }}>
                No stores yet. Vendors can create stores from their panel.
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="shop-section">
        <div className="shop-section-head">
          <h2>Deals of the Day</h2>
          <Link to="/customer/products">VIEW ALL</Link>
        </div>
        {loading ? (
          <p className="shop-muted" style={{ padding: 16 }}>
            Loading deals...
          </p>
        ) : deals.length ? (
          <div className="shop-product-rail">
            {deals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="shop-empty" style={{ boxShadow: "none" }}>
            <h2>No products yet</h2>
            <p>Check back once vendors add items to their catalogs.</p>
          </div>
        )}
      </section>

      {byCategory.map(({ category, items }) => (
        <section className="shop-section" key={category._id}>
          <div className="shop-section-head">
            <h2>{category.name}</h2>
            <Link to={`/customer/products?category=${category.slug}`}>VIEW ALL</Link>
          </div>
          <div className="shop-product-rail">
            {items.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
};

export default CustomerHome;
