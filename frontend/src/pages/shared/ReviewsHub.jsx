import { useEffect, useMemo, useState } from "react";
import { productApi } from "../../api/services";
import Pagination from "../../components/Pagination";
import usePagination from "../../hooks/usePagination";
import "../../layouts/PanelLayout.css";
import { notify } from "../../utils/notify";

/**
 * Reviews hub — shows products ready for ratings engagement.
 * Full review CRUD can plug into this list later.
 */
const ReviewsHub = ({ scope = "vendor" }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const response =
          scope === "vendor"
            ? await productApi.vendorList()
            : await productApi.list({});
        if (!active) return;
        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];
        setProducts(list);
      } catch (err) {
        if (!active) return;
        notify.fromError(err, "Failed to load products.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [scope]);

  const rows = useMemo(
    () =>
      products.map((p) => ({
        id: p._id,
        name: p.name,
        rating: Number(p.rating) || 0,
        reviewCount: Number(p.numReviews || p.reviewsCount || 0),
        status: p.status || "active",
      })),
    [products]
  );

  const { pageItems, page, setPage, totalPages, totalItems, from, to } =
    usePagination(rows, { pageSize: 10 });

  const avg =
    rows.length === 0
      ? 0
      : rows.reduce((sum, r) => sum + r.rating, 0) / rows.length;

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Reviews</h2>
        <p className="page-subtitle">
          Monitor product reputation. Encourage buyers to rate delivered orders for
          better conversion.
        </p>
      </div>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Products tracked</p>
          <h3>{rows.length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Avg. rating</p>
          <h3>{avg ? avg.toFixed(1) : "—"}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Total reviews</p>
          <h3>{rows.reduce((s, r) => s + r.reviewCount, 0)}</h3>
        </div>
      </div>

      <div className="form-card">
        <h3>Best practices</h3>
        <ul className="muted" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.8 }}>
          <li>Follow up after delivery to request honest reviews</li>
          <li>Respond to low ratings with resolution offers</li>
          <li>Keep product images and descriptions accurate to reduce returns</li>
        </ul>
      </div>

      {loading ? <p className="muted">Loading...</p> : null}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Rating</th>
              <th>Reviews</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>
                  {row.rating ? (
                    <>
                      <i className="fa-solid fa-star" style={{ color: "#fbbf24" }} />{" "}
                      {row.rating.toFixed(1)}
                    </>
                  ) : (
                    "No ratings"
                  )}
                </td>
                <td>{row.reviewCount}</td>
                <td>
                  <span className="status-chip">{row.status}</span>
                </td>
              </tr>
            ))}
            {!loading && rows.length === 0 ? (
              <tr>
                <td colSpan={4}>Add products to start collecting reviews.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        from={from}
        to={to}
        onPageChange={setPage}
      />
    </div>
  );
};

export default ReviewsHub;
