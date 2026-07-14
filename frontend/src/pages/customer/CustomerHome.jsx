import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { bannerApi, categoryApi, productApi, storeApi } from "../../api/services";
import HomeHeroSlider from "../../components/shop/HomeHeroSlider";
import ProductCard from "../../components/shop/ProductCard";
import { useRequireCustomerAuth } from "../../hooks/useRequireCustomerAuth";
import { getCategoryIcon } from "../../utils/categoryIcons";

const CustomerHome = () => {
  const { isCustomer } = useRequireCustomerAuth();
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sliders, setSliders] = useState([]);
  const [offers, setOffers] = useState([]);
  const [categoryBanners, setCategoryBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [productsRes, categoriesRes, bannersRes] = await Promise.all([
          productApi.list({ status: "active" }),
          categoryApi.list(),
          bannerApi.list(),
        ]);
        if (!active) return;

        setProducts(productsRes.data || []);
        const cats = Array.isArray(categoriesRes.data)
          ? categoriesRes.data
          : categoriesRes.data?.data || [];
        setCategories(cats);

        const banners = bannersRes.data?.banners || [];
        setSliders(banners.filter((b) => b.type === "slider"));
        setOffers(banners.filter((b) => b.type === "offer"));
        setCategoryBanners(banners.filter((b) => b.type === "category"));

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

  const deals = useMemo(() => {
    const discounted = products.filter(
      (p) => p.discountPrice > 0 && p.discountPrice < p.price
    );
    const featured = products.filter((p) => p.isFeatured);
    const pool = discounted.length
      ? discounted
      : featured.length
        ? featured
        : products;
    return pool.slice(0, 8);
  }, [products]);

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
      <HomeHeroSlider slides={sliders} />

      <section className="shop-section shop-category-grid-section">
        <div className="shop-section-head">
          <h2>Shop by Category</h2>
          <Link to="/customer/products">VIEW ALL</Link>
        </div>
        <div className="shop-category-grid">
          {(categoryBanners.length
            ? categoryBanners
            : categories.slice(0, 8).map((c) => ({
                _id: c._id,
                title: c.name,
                category: c,
                image: null,
              }))
          ).map((item) => {
            const slug = item.category?.slug;
            const to = slug
              ? `/customer/products?category=${slug}`
              : item.linkUrl || "/customer/products";
            return (
              <Link key={item._id} className="shop-category-tile" to={to}>
                {item.image?.url ? (
                  <img src={item.image.url} alt={item.title} />
                ) : (
                  <span className="shop-category-tile-icon">
                    <i
                      className={getCategoryIcon(
                        item.category?.slug ||
                          String(item.title || "")
                            .toLowerCase()
                            .replace(/\s+/g, "")
                      )}
                      aria-hidden="true"
                    />
                  </span>
                )}
                <strong>{item.title || item.category?.name}</strong>
              </Link>
            );
          })}
          {!loading && !categories.length && !categoryBanners.length ? (
            <p className="shop-muted">Categories will appear here once created by admin.</p>
          ) : null}
        </div>
      </section>

      {offers.length ? (
        <section className="shop-section">
          <div className="shop-section-head">
            <h2>Offers for You</h2>
          </div>
          <div className="shop-offer-rail">
            {offers.map((offer) => (
              <Link
                key={offer._id}
                className="shop-offer-card"
                to={
                  offer.linkUrl ||
                  (offer.category?.slug
                    ? `/customer/products?category=${offer.category.slug}`
                    : "/customer/products")
                }
              >
                {offer.image?.url ? (
                  <img src={offer.image.url} alt={offer.title} />
                ) : null}
                <div>
                  {offer.badgeText ? <em>{offer.badgeText}</em> : null}
                  <h3>{offer.title}</h3>
                  {offer.subtitle ? <p>{offer.subtitle}</p> : null}
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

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
