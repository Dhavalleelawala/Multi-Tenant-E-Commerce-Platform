import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { reviewApi } from "../../api/services";
import Pagination from "../../components/Pagination";
import usePagination from "../../hooks/usePagination";
import "../../layouts/PanelLayout.css";
import { notify } from "../../utils/notify";

/**
 * Vendor: reviews on own products. Admin: all product reviews.
 */
const ReviewsHub = ({ scope = "vendor" }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await reviewApi.manage();
      setReviews(response.data?.reviews || []);
    } catch (err) {
      notify.fromError(err, "Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [scope]);

  const productOptions = useMemo(() => {
    const map = new Map();
    for (const r of reviews) {
      const p = r.product;
      if (p?._id) map.set(p._id, p.name);
    }
    return [...map.entries()];
  }, [reviews]);

  const filtered = useMemo(
    () =>
      selectedProduct
        ? reviews.filter((r) => String(r.product?._id) === selectedProduct)
        : reviews,
    [reviews, selectedProduct]
  );

  const { pageItems, page, setPage, totalPages, totalItems, from, to } =
    usePagination(filtered, { pageSize: 10 });

  const avg =
    filtered.length === 0
      ? 0
      : filtered.reduce((sum, r) => sum + Number(r.rating || 0), 0) / filtered.length;

  async function handleDelete(id) {
    if (!window.confirm("Remove this review?")) return;
    try {
      await reviewApi.remove(id);
      notify.success("Review removed.");
      await load();
    } catch (err) {
      notify.fromError(err, "Could not delete review.");
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Reviews</h2>
        <p className="page-subtitle">
          {scope === "vendor"
            ? "Ratings and photo reviews on your products."
            : "All marketplace product reviews across vendors."}
        </p>
      </div>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Reviews</p>
          <h3>{filtered.length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Avg. rating</p>
          <h3>{avg ? avg.toFixed(1) : "—"}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">With photos</p>
          <h3>{filtered.filter((r) => r.images?.length).length}</h3>
        </div>
      </div>

      <div className="form-card" style={{ maxWidth: 420 }}>
        <label className="muted">Filter by product</label>
        <select
          value={selectedProduct}
          onChange={(e) => setSelectedProduct(e.target.value)}
        >
          <option value="">All products</option>
          {productOptions.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {loading ? <p className="muted">Loading...</p> : null}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Customer</th>
              <th>Rating</th>
              <th>Comment</th>
              <th>Photos</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((review) => (
              <tr key={review._id}>
                <td>
                  {review.product?._id ? (
                    <Link to={`/customer/products/${review.product._id}`}>
                      {review.product.name}
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
                <td>{review.customer?.name || "Customer"}</td>
                <td>
                  <i className="fa-solid fa-star" style={{ color: "#fbbf24" }} />{" "}
                  {review.rating}
                </td>
                <td style={{ maxWidth: 280 }}>
                  {review.title ? <strong>{review.title}: </strong> : null}
                  {review.comment || "—"}
                </td>
                <td>
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {(review.images || []).slice(0, 3).map((img) => (
                      <a
                        key={img.public_id || img.url}
                        href={img.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img
                          src={img.url}
                          alt=""
                          style={{
                            width: 36,
                            height: 36,
                            objectFit: "cover",
                            borderRadius: 4,
                          }}
                        />
                      </a>
                    ))}
                    {!review.images?.length ? "—" : null}
                  </div>
                </td>
                <td>
                  {review.createdAt
                    ? new Date(review.createdAt).toLocaleDateString()
                    : "—"}
                </td>
                <td>
                  <button
                    type="button"
                    className="panel-btn danger"
                    onClick={() => handleDelete(review._id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  No reviews yet. Customers can rate products from the product page.
                </td>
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
