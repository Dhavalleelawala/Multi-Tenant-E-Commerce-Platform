import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { bannerApi, categoryApi, storeApi } from "../../api/services";
import { notify } from "../../utils/notify";
import "../../layouts/PanelLayout.css";

const initialForm = {
  title: "",
  subtitle: "",
  type: "slider",
  linkUrl: "",
  category: "",
  badgeText: "",
  sortOrder: "0",
  isActive: true,
};

/**
 * CMS for Flipkart-style home slider / offers / category tiles.
 * Admin sees all; vendor manages their own banners.
 */
const MarketingBanners = ({ scope = "admin" }) => {
  const user = useSelector((state) => state.user.user);
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [storeId, setStoreId] = useState("");
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [bannerRes, catRes] = await Promise.all([
        bannerApi.manage(),
        categoryApi.list(),
      ]);
      setBanners(bannerRes.data?.banners || []);
      const cats = Array.isArray(catRes.data)
        ? catRes.data
        : catRes.data?.data || [];
      setCategories(cats);
    } catch (err) {
      notify.fromError(err, "Failed to load banners.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (scope !== "vendor" || !user?.id) return;
    let active = true;
    storeApi
      .getByVendor(user.id)
      .then((res) => {
        if (active) setStoreId(res.data?.data?._id || "");
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [scope, user?.id]);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleCreate(event) {
    event.preventDefault();
    if (!image) {
      notify.warning("Please choose a banner image.");
      return;
    }
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === "isActive") formData.append(key, value ? "true" : "false");
        else if (value !== "") formData.append(key, value);
      });
      if (scope === "vendor" && storeId) formData.append("store", storeId);
      formData.append("image", image);

      await bannerApi.create(formData);
      notify.success("Banner created. It will show on the shop home.");
      setForm(initialForm);
      setImage(null);
      event.target.reset?.();
      await load();
    } catch (err) {
      notify.fromError(err, "Could not create banner.");
    }
  }

  async function toggleActive(banner) {
    try {
      const formData = new FormData();
      formData.append("isActive", banner.isActive ? "false" : "true");
      await bannerApi.update(banner._id, formData);
      notify.success(banner.isActive ? "Banner hidden." : "Banner activated.");
      await load();
    } catch (err) {
      notify.fromError(err, "Update failed.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this banner?")) return;
    try {
      await bannerApi.remove(id);
      notify.success("Banner deleted.");
      await load();
    } catch (err) {
      notify.fromError(err, "Delete failed.");
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Home Marketing</h2>
        <p className="page-subtitle">
          Manage Flipkart-style sliders, offer strips, and category highlights
          shown on the customer home page.
        </p>
      </div>

      <div className="form-card">
        <h3>Add banner</h3>
        <form className="panel-form" onSubmit={handleCreate}>
          <select name="type" value={form.type} onChange={updateField}>
            <option value="slider">Hero slider</option>
            <option value="offer">Offer card</option>
            <option value="category">Category highlight</option>
          </select>
          <input
            name="title"
            placeholder="Title"
            value={form.title}
            onChange={updateField}
            required
          />
          <input
            name="subtitle"
            placeholder="Subtitle"
            value={form.subtitle}
            onChange={updateField}
          />
          <input
            name="badgeText"
            placeholder="Badge text (e.g. 50% OFF)"
            value={form.badgeText}
            onChange={updateField}
          />
          <input
            name="linkUrl"
            placeholder="Link URL (optional, e.g. /customer/products)"
            value={form.linkUrl}
            onChange={updateField}
          />
          <select name="category" value={form.category} onChange={updateField}>
            <option value="">Link to category (optional)</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            name="sortOrder"
            type="number"
            placeholder="Sort order"
            value={form.sortOrder}
            onChange={updateField}
          />
          <label
            className="muted"
            style={{ display: "flex", gap: 8, alignItems: "center" }}
          >
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={updateField}
            />
            Active
          </label>
          <input
            type="file"
            accept="image/*"
            required
            onChange={(e) => setImage(e.target.files?.[0] || null)}
          />
          <p className="muted" style={{ margin: 0 }}>
            Recommended: slider 1600×420, offers/category ~800×400. Images are
            auto-resized.
          </p>
          <button className="panel-btn" type="submit">
            Publish banner
          </button>
        </form>
      </div>

      {loading ? <p className="muted">Loading…</p> : null}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Preview</th>
              <th>Title</th>
              <th>Type</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {banners.map((banner) => (
              <tr key={banner._id}>
                <td>
                  {banner.image?.url ? (
                    <img
                      src={banner.image.url}
                      alt=""
                      style={{
                        width: 96,
                        height: 40,
                        objectFit: "cover",
                        borderRadius: 4,
                      }}
                    />
                  ) : (
                    "—"
                  )}
                </td>
                <td>
                  <strong>{banner.title}</strong>
                  {banner.subtitle ? (
                    <div className="muted" style={{ fontSize: 12 }}>
                      {banner.subtitle}
                    </div>
                  ) : null}
                </td>
                <td>
                  <span className="status-chip">{banner.type}</span>
                </td>
                <td>{banner.isActive ? "Active" : "Hidden"}</td>
                <td className="row-actions">
                  <button
                    type="button"
                    className="panel-btn secondary"
                    onClick={() => toggleActive(banner)}
                  >
                    {banner.isActive ? "Hide" : "Show"}
                  </button>
                  <button
                    type="button"
                    className="panel-btn danger"
                    onClick={() => handleDelete(banner._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!loading && !banners.length ? (
              <tr>
                <td colSpan={5}>
                  No banners yet. Create a hero slider to animate the home page.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MarketingBanners;
