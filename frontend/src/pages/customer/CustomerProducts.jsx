import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { categoryApi, productApi } from "../../api/services";
import ProductCard from "../../components/shop/ProductCard";
import { RecentlyViewedRail } from "../../components/shop/EngagementBlocks";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";
import { getRecentlyViewed } from "../../utils/recentlyViewed";
import { getProductPricing } from "../../utils/productDisplay";

function sellPrice(p) {
  return getProductPricing(p).price;
}

const CustomerProducts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const categorySlug = searchParams.get("category") || "";
  const [keyword, setKeyword] = useState(initialQ);
  const [products, setProducts] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [sort, setSort] = useState("relevance");
  const [loading, setLoading] = useState(true);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    setRecent(getRecentlyViewed());
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      const q = searchParams.get("q") || "";
      const category = searchParams.get("category") || "";
      setKeyword(q);

      try {
        if (category) {
          const catRes = await categoryApi.getBySlug(category);
          if (active) setCategoryName(catRes.data?.data?.name || category);
        } else if (active) {
          setCategoryName("");
        }

        let list = [];
        if (q.trim()) {
          const response = await productApi.search(q.trim());
          list = response.data || [];
          if (category) {
            list = list.filter(
              (p) =>
                p.category?.slug === category ||
                String(p.category?._id || p.category) === category
            );
          }
        } else {
          const params = { status: "active" };
          if (category) params.category = category;
          const response = await productApi.list(params);
          list = response.data || [];
        }

        if (active) setProducts(list);
      } catch (err) {
        console.error(err);
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const sorted = useMemo(() => {
    const list = [...products];
    if (sort === "price-asc") list.sort((a, b) => sellPrice(a) - sellPrice(b));
    else if (sort === "price-desc") list.sort((a, b) => sellPrice(b) - sellPrice(a));
    else if (sort === "discount") {
      list.sort((a, b) => {
        const oa = getProductPricing(a).offer || 0;
        const ob = getProductPricing(b).offer || 0;
        return ob - oa;
      });
    } else if (sort === "rating") {
      list.sort(
        (a, b) =>
          (b.averageRating || 0) - (a.averageRating || 0) ||
          (b.totalReviews || 0) - (a.totalReviews || 0)
      );
    }
    return list;
  }, [products, sort]);

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(sorted, {
    pageSize: 12,
    resetKey: `${searchParams.toString()}-${sort}`,
  });

  const title = keyword
    ? `Results for “${keyword}”`
    : categoryName
      ? categoryName
      : "All Products";

  return (
    <>
      <div className="cx-welcome" style={{ marginBottom: "1rem" }}>
        <div>
          <strong>{title}</strong>
          <p>
            {loading
              ? "Finding great picks…"
              : `${totalItems} product${totalItems === 1 ? "" : "s"} · sort by deals, price, or rating`}
          </p>
        </div>
        <Link className="shop-btn shop-btn-outline" to="/customer">
          Back to home
        </Link>
      </div>

      <form
        className="shop-toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          const next = {};
          if (keyword.trim()) next.q = keyword.trim();
          if (categorySlug) next.category = categorySlug;
          setSearchParams(next);
        }}
      >
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Search products, brands and more"
        />
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="relevance">Relevance</option>
          <option value="discount">Biggest discount</option>
          <option value="rating">Top rated</option>
          <option value="price-asc">Price — Low to High</option>
          <option value="price-desc">Price — High to Low</option>
        </select>
        <button className="shop-btn shop-btn-primary" type="submit">
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true" /> Search
        </button>
      </form>

      {!keyword && !categorySlug ? <RecentlyViewedRail items={recent} /> : null}

      {loading ? (
        <p className="shop-muted">Loading products...</p>
      ) : sorted.length ? (
        <section className="shop-section">
          <div className="shop-product-grid">
            {pageItems.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                highlightDeal={(getProductPricing(product).offer || 0) >= 20}
              />
            ))}
          </div>
          <Pagination
            variant="shop"
            page={page}
            totalPages={totalPages}
            totalItems={totalItems}
            from={from}
            to={to}
            onPageChange={setPage}
          />
        </section>
      ) : (
        <div className="shop-empty">
          <h2>No products found</h2>
          <p>Try another keyword, or jump back to deals you already liked.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            <button
              type="button"
              className="shop-btn shop-btn-primary"
              onClick={() => {
                setKeyword("");
                setSearchParams({});
              }}
            >
              Clear filters
            </button>
            <Link className="shop-btn shop-btn-outline" to="/customer">
              Home deals
            </Link>
          </div>
          <RecentlyViewedRail items={recent} />
        </div>
      )}
    </>
  );
};

export default CustomerProducts;
