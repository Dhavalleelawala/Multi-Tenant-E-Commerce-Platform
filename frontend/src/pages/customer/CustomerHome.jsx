import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { bannerApi, categoryApi, productApi, storeApi, unwrapList } from "../../api/services";
import HomeHeroSlider from "../../components/shop/HomeHeroSlider";
import ProductCard from "../../components/shop/ProductCard";
import {
  DealCountdown,
  RecentlyViewedRail,
  TrustPerkStrip,
  WelcomeBackBanner,
} from "../../components/shop/EngagementBlocks";
import { useRequireCustomerAuth } from "../../hooks/useRequireCustomerAuth";
import { getCategoryIcon } from "../../utils/categoryIcons";
import { getRecentlyViewed } from "../../utils/recentlyViewed";
import { recordVisit } from "../../utils/visitTracker";
import {
  readShopCache,
  writeShopCache,
  SHOP_CACHE_KEYS,
} from "../../utils/shopBootstrapCache";

function readHomeBootstrap() {
  return readShopCache(SHOP_CACHE_KEYS.home) || null;
}

const CustomerHome = () => {
  const { isCustomer } = useRequireCustomerAuth();
  const user = useSelector((state) => state.user.user);
  const wishlistCount = useSelector((state) => state.wishlist.items.length);
  const cached = readHomeBootstrap();
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState(() => cached?.products || []);
  const [categories, setCategories] = useState(() => cached?.categories || []);
  const [sliders, setSliders] = useState(() => cached?.sliders || []);
  const [offers, setOffers] = useState(() => cached?.offers || []);
  const [categoryBanners, setCategoryBanners] = useState(
    () => cached?.categoryBanners || []
  );
  const [loading, setLoading] = useState(() => !cached?.products?.length);
  const [visit, setVisit] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    setVisit(recordVisit());
    setRecent(getRecentlyViewed());
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [productsRes, categoriesRes, bannersRes] = await Promise.all([
          productApi.list({ status: "active", page: 1, limit: 12, sort: "newest" }),
          categoryApi.list(),
          bannerApi.list(),
        ]);
        if (!active) return;

        const nextProducts = unwrapList(productsRes.data).data;
        const cats = Array.isArray(categoriesRes.data)
          ? categoriesRes.data
          : categoriesRes.data?.data || [];
        const banners = bannersRes.data?.banners || [];
        const nextSliders = banners.filter((b) => b.type === "slider");
        const nextOffers = banners.filter((b) => b.type === "offer");
        const nextCategoryBanners = banners.filter((b) => b.type === "category");

        setProducts(nextProducts);
        setCategories(cats);
        setSliders(nextSliders);
        setOffers(nextOffers);
        setCategoryBanners(nextCategoryBanners);

        writeShopCache(SHOP_CACHE_KEYS.home, {
          products: nextProducts,
          categories: cats,
          sliders: nextSliders,
          offers: nextOffers,
          categoryBanners: nextCategoryBanners,
        });
        writeShopCache(SHOP_CACHE_KEYS.categories, cats);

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

  const topRated = useMemo(() => {
    return [...products]
      .filter((p) => (p.averageRating || 0) > 0 || (p.totalReviews || 0) > 0)
      .sort(
        (a, b) =>
          (b.averageRating || 0) - (a.averageRating || 0) ||
          (b.totalReviews || 0) - (a.totalReviews || 0)
      )
      .slice(0, 8);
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

  const firstName = user?.firstName;

  return (
    <>
      <HomeHeroSlider slides={sliders} />

      {visit?.isReturning ? <WelcomeBackBanner visit={visit} /> : null}

      <div className="cx-promo-rail">
        <Link className="cx-promo-card cx-promo-a" to="/customer/products">
          <span>Marketplace</span>
          <strong>{firstName ? `Hi ${firstName}, shop fresh picks` : "Discover new arrivals"}</strong>
          <p>{products.length ? `${products.length}+ live products` : "Browse the catalog"}</p>
        </Link>
        <Link
          className="cx-promo-card cx-promo-b"
          to={isCustomer ? "/customer/account/coupons" : "/login"}
        >
          <span>Save more</span>
          <strong>Coupons at checkout</strong>
          <p>Apply store codes and watch totals drop</p>
        </Link>
        <Link
          className="cx-promo-card cx-promo-c"
          to={isCustomer ? "/customer/account/wishlist" : "/customer/products"}
        >
          <span>Come back ready</span>
          <strong>
            {wishlistCount ? `${wishlistCount} saved item${wishlistCount === 1 ? "" : "s"}` : "Build your wishlist"}
          </strong>
          <p>Heart products now — shop them next visit</p>
        </Link>
      </div>

      <TrustPerkStrip />

      <RecentlyViewedRail items={recent} />

      <section className="shop-section shop-category-grid-section">
        <div className="shop-section-head">
          <div>
            <h2>Shop by Category</h2>
            <p className="cx-section-sub">Jump straight to what you love</p>
          </div>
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
            <div>
              <h2>Offers for You</h2>
              <p className="cx-section-sub">Hand-picked campaigns from sellers</p>
            </div>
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
            <div>
              <h2>Top Stores</h2>
              <p className="cx-section-sub">Favorite vendors worth revisiting</p>
            </div>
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
          <div>
            <h2>Deals of the Day</h2>
            <p className="cx-section-sub">Limited window — grab them before midnight</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <DealCountdown />
            <Link to="/customer/products">VIEW ALL</Link>
          </div>
        </div>
        {loading ? (
          <p className="shop-muted" style={{ padding: 16 }}>
            Loading deals...
          </p>
        ) : deals.length ? (
          <div className="shop-product-rail">
            {deals.map((product) => (
              <ProductCard key={product._id} product={product} highlightDeal />
            ))}
          </div>
        ) : (
          <div className="shop-empty" style={{ boxShadow: "none" }}>
            <h2>No products yet</h2>
            <p>Check back once vendors add items to their catalogs.</p>
          </div>
        )}
      </section>

      {topRated.length ? (
        <section className="shop-section">
          <div className="shop-section-head">
            <div>
              <h2>Loved by shoppers</h2>
              <p className="cx-section-sub">Top-rated picks people come back for</p>
            </div>
            <Link to="/customer/products">VIEW ALL</Link>
          </div>
          <div className="shop-product-rail">
            {topRated.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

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
