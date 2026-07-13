import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { categoryApi, productApi } from "../../api/services";
import ProductCard from "../../components/shop/ProductCard";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";

const CustomerProducts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get("q") || "";
  const categorySlug = searchParams.get("category") || "";
  const [keyword, setKeyword] = useState(initialQ);
  const [products, setProducts] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [sort, setSort] = useState("relevance");
  const [loading, setLoading] = useState(true);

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

  const sorted = [...products].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    return 0;
  });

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
      <h1 className="shop-page-title">{title}</h1>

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
          <option value="price-asc">Price — Low to High</option>
          <option value="price-desc">Price — High to Low</option>
        </select>
        <button className="shop-btn shop-btn-primary" type="submit">
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true" /> Search
        </button>
      </form>

      {loading ? (
        <p className="shop-muted">Loading products...</p>
      ) : sorted.length ? (
        <section className="shop-section">
          <div className="shop-product-grid">
            {pageItems.map((product) => (
              <ProductCard key={product._id} product={product} />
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
          <p>Try another keyword or browse all products.</p>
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
        </div>
      )}
    </>
  );
};

export default CustomerProducts;
