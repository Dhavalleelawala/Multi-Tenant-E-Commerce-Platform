import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { reviewApi } from "../../api/services";
import { useRequireCustomerAuth } from "../../hooks/useRequireCustomerAuth";
import { notify } from "../../utils/notify";

function Stars({ value, onChange, size = "1rem" }) {
  return (
    <div className="shop-stars" style={{ fontSize: size }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={n <= value ? "is-on" : ""}
          onClick={() => onChange?.(n)}
          disabled={!onChange}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
        >
          <i className="fa-solid fa-star" aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

function customerIdOf(review) {
  return String(review.customer?._id || review.customer || "");
}

const ProductReviews = ({ productId, onStatsChange, embedded = false }) => {
  const user = useSelector((state) => state.user.user);
  const { isCustomer, requireAuth } = useRequireCustomerAuth();
  const myId = String(user?.id || user?._id || "");

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [images, setImages] = useState([]);
  const [removeImageIds, setRemoveImageIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await reviewApi.byProduct(productId);
      setReviews(res.data?.reviews || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (productId) {
      setEditing(false);
      setImages([]);
      setRemoveImageIds([]);
      load();
    }
  }, [productId]);

  const mine = useMemo(
    () => (myId ? reviews.find((r) => customerIdOf(r) === myId) : null),
    [reviews, myId]
  );

  useEffect(() => {
    if (mine && editing) {
      setRating(mine.rating || 5);
      setTitle(mine.title || "");
      setComment(mine.comment || "");
      setImages([]);
      setRemoveImageIds([]);
    }
  }, [mine, editing]);

  const breakdown = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of reviews) counts[r.rating] = (counts[r.rating] || 0) + 1;
    return counts;
  }, [reviews]);

  const avg =
    reviews.length === 0
      ? 0
      : Math.round(
          (reviews.reduce((s, r) => s + Number(r.rating), 0) / reviews.length) * 10
        ) / 10;

  function resetForm() {
    setTitle("");
    setComment("");
    setImages([]);
    setRemoveImageIds([]);
    setRating(5);
    setEditing(false);
  }

  async function handleCreate(event) {
    event.preventDefault();
    if (!requireAuth("Please login as a customer to write a review.")) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("productId", productId);
      formData.append("rating", String(rating));
      formData.append("title", title);
      formData.append("comment", comment);
      images.slice(0, 4).forEach((file) => formData.append("images", file));

      const res = await reviewApi.create(formData);
      notify.success("Review posted. Thank you!");
      resetForm();
      await load();
      onStatsChange?.({
        averageRating: res.data?.averageRating,
        totalReviews: res.data?.totalReviews,
      });
    } catch (err) {
      notify.fromError(err, "Could not post review.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdate(event) {
    event.preventDefault();
    if (!mine?._id) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("rating", String(rating));
      formData.append("title", title);
      formData.append("comment", comment);
      if (removeImageIds.length) {
        formData.append("removeImages", JSON.stringify(removeImageIds));
      }
      images.slice(0, 4).forEach((file) => formData.append("images", file));

      const res = await reviewApi.update(mine._id, formData);
      notify.success("Your review was updated.");
      resetForm();
      await load();
      onStatsChange?.({
        averageRating: res.data?.averageRating,
        totalReviews: res.data?.totalReviews,
      });
    } catch (err) {
      notify.fromError(err, "Could not update review.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(reviewId) {
    if (!window.confirm("Delete your review? This cannot be undone.")) return;
    try {
      const res = await reviewApi.remove(reviewId);
      notify.success("Review deleted.");
      resetForm();
      await load();
      onStatsChange?.({
        averageRating: res.data?.averageRating,
        totalReviews: res.data?.totalReviews,
      });
    } catch (err) {
      notify.fromError(err, "Could not delete review.");
    }
  }

  function toggleRemoveExisting(publicId) {
    setRemoveImageIds((prev) =>
      prev.includes(publicId) ? prev.filter((id) => id !== publicId) : [...prev, publicId]
    );
  }

  const keptExisting =
    editing && mine
      ? (mine.images || []).filter((img) => !removeImageIds.includes(img.public_id))
      : [];

  return (
    <section className={`shop-reviews ${embedded ? "is-embedded" : ""}`} id="reviews">
      {!embedded ? (
        <div className="shop-section-head">
          <h2>Ratings &amp; Reviews</h2>
        </div>
      ) : null}

      <div className="shop-reviews-summary">
        <div className="shop-reviews-score">
          <strong>{avg || "—"}</strong>
          <Stars value={Math.round(avg)} />
          <span className="shop-muted">{reviews.length} ratings</span>
        </div>
        <div className="shop-reviews-bars">
          {[5, 4, 3, 2, 1].map((n) => {
            const count = breakdown[n] || 0;
            const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
            return (
              <div key={n} className="shop-reviews-bar-row">
                <span>{n}★</span>
                <div className="shop-reviews-bar">
                  <i style={{ width: `${pct}%` }} />
                </div>
                <em>{count}</em>
              </div>
            );
          })}
        </div>
      </div>

      {isCustomer && !mine ? (
        <form className="shop-review-form" onSubmit={handleCreate}>
          <h3>Rate this product</h3>
          <Stars value={rating} onChange={setRating} size="1.25rem" />
          <input
            type="text"
            placeholder="Review title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
          />
          <textarea
            placeholder="Share your experience…"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            required
            maxLength={2000}
          />
          <label className="shop-review-upload">
            <span>Add photos (up to 4)</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setImages(Array.from(e.target.files || []).slice(0, 4))}
            />
          </label>
          {images.length ? (
            <p className="shop-muted">{images.length} image(s) selected</p>
          ) : null}
          <button className="shop-btn shop-btn-primary" type="submit" disabled={submitting}>
            {submitting ? "Posting…" : "Submit Review"}
          </button>
        </form>
      ) : null}

      {isCustomer && mine && editing ? (
        <form className="shop-review-form" onSubmit={handleUpdate}>
          <h3>Edit your review</h3>
          <Stars value={rating} onChange={setRating} size="1.25rem" />
          <input
            type="text"
            placeholder="Review title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
          />
          <textarea
            placeholder="Share your experience…"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            required
            maxLength={2000}
          />
          {mine.images?.length ? (
            <div className="shop-review-photos shop-review-photos--edit">
              {mine.images.map((img) => {
                const marked = removeImageIds.includes(img.public_id);
                return (
                  <button
                    key={img.public_id || img.url}
                    type="button"
                    className={marked ? "is-removed" : ""}
                    onClick={() => toggleRemoveExisting(img.public_id)}
                    title={marked ? "Undo remove" : "Remove photo"}
                  >
                    <img src={img.url} alt="Review" />
                    <span>{marked ? "Undo" : "Remove"}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
          <label className="shop-review-upload">
            <span>
              Add more photos (up to {Math.max(0, 4 - keptExisting.length)} more)
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) =>
                setImages(
                  Array.from(e.target.files || []).slice(
                    0,
                    Math.max(0, 4 - keptExisting.length)
                  )
                )
              }
            />
          </label>
          <div className="shop-review-form-actions">
            <button className="shop-btn shop-btn-primary" type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Update Review"}
            </button>
            <button
              className="shop-btn shop-btn-ghost"
              type="button"
              onClick={() => {
                setEditing(false);
                setImages([]);
                setRemoveImageIds([]);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {!isCustomer ? (
        <p className="shop-muted" style={{ padding: "0 20px 16px" }}>
          <Link to="/login">Login</Link> as a customer to write, edit, or delete your review.
        </p>
      ) : null}

      {loading ? <p className="shop-muted" style={{ padding: "0 20px" }}>Loading reviews…</p> : null}

      <div className="shop-review-list">
        {reviews.map((review) => {
          const isMine = myId && customerIdOf(review) === myId;
          return (
            <article
              key={review._id}
              className={`shop-review-card ${isMine ? "is-mine" : ""}`}
            >
              <div className="shop-review-card-head">
                <span className="shop-rating">
                  <i className="fa-solid fa-star" aria-hidden="true" /> {review.rating}
                </span>
                <strong>
                  {review.customer?.name || "Customer"}
                  {isMine ? <em className="shop-review-you"> · You</em> : null}
                </strong>
                <time dateTime={review.createdAt}>
                  {review.createdAt
                    ? new Date(review.createdAt).toLocaleDateString()
                    : ""}
                </time>
              </div>
              {review.title ? <h4>{review.title}</h4> : null}
              {review.comment ? <p>{review.comment}</p> : null}
              {review.images?.length ? (
                <div className="shop-review-photos">
                  {review.images.map((img) => (
                    <a
                      key={img.public_id || img.url}
                      href={img.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <img src={img.url} alt="Review" />
                    </a>
                  ))}
                </div>
              ) : null}
              {isCustomer && isMine && !editing ? (
                <div className="shop-review-card-actions">
                  <button
                    type="button"
                    className="shop-btn shop-btn-outline"
                    onClick={() => setEditing(true)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="shop-btn shop-btn-ghost"
                    onClick={() => handleDelete(review._id)}
                  >
                    Delete
                  </button>
                </div>
              ) : null}
            </article>
          );
        })}
        {!loading && !reviews.length ? (
          <p className="shop-muted">No reviews yet. Be the first to rate this product.</p>
        ) : null}
      </div>
    </section>
  );
};

export default ProductReviews;
