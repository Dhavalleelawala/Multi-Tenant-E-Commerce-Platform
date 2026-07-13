import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { storeApi } from "../../api/services";
import "../../layouts/PanelLayout.css";
import { notify } from "../../utils/notify";

const VendorShipping = () => {
  const user = useSelector((state) => state.user.user);
  const vendorId = user?.id || user?._id;
  const [store, setStore] = useState(null);
  const [form, setForm] = useState({
    shippingFee: 0,
    freeShippingAbove: "",
    estimatedDeliveryDays: 5,
    shippingPolicy: "",
    returnPolicy: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!vendorId) return;
      setLoading(true);
      try {
        const res = await storeApi.getByVendor(vendorId);
        if (!active) return;
        const data = res.data.data || res.data;
        setStore(data);
        setForm({
          shippingFee: data.shippingFee ?? 0,
          freeShippingAbove: data.freeShippingAbove ?? "",
          estimatedDeliveryDays: data.estimatedDeliveryDays ?? 5,
          shippingPolicy: data.shippingPolicy || "",
          returnPolicy: data.returnPolicy || "",
        });
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 404) {
          notify.warning("Create your store first under Store Profile.");
        } else {
          notify.fromError(err, "Failed to load shipping settings.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [vendorId]);

  function onChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!store?._id) return;
    setSaving(true);

    try {
      const payload = {
        shippingFee: Number(form.shippingFee) || 0,
        freeShippingAbove:
          form.freeShippingAbove === ""
            ? null
            : Number(form.freeShippingAbove),
        estimatedDeliveryDays: Number(form.estimatedDeliveryDays) || 5,
        shippingPolicy: form.shippingPolicy,
        returnPolicy: form.returnPolicy,
      };
      const res = await storeApi.update(store._id, payload);
      setStore(res.data.data || res.data);
      notify.success("Shipping & return settings saved.");
    } catch (err) {
      notify.fromError(err, "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="muted">Loading shipping settings...</p>;
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Shipping & Returns</h2>
        <p className="page-subtitle">
          Set delivery fees, free-shipping thresholds, and return policies for your
          storefront.
        </p>
      </div>

      {!store?._id ? (
        <div className="form-card">
          <p className="muted">
            Create your store first under Store Profile before configuring shipping.
          </p>
        </div>
      ) : (
        <form className="form-card stack-gap" onSubmit={handleSave}>
          <h3>{store.storeName}</h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 12,
            }}
          >
            <label className="muted">
              Flat shipping fee (₹)
              <input
                type="number"
                min="0"
                name="shippingFee"
                value={form.shippingFee}
                onChange={onChange}
              />
            </label>
            <label className="muted">
              Free shipping above (₹)
              <input
                type="number"
                min="0"
                name="freeShippingAbove"
                value={form.freeShippingAbove}
                onChange={onChange}
                placeholder="Optional"
              />
            </label>
            <label className="muted">
              Est. delivery (days)
              <input
                type="number"
                min="1"
                name="estimatedDeliveryDays"
                value={form.estimatedDeliveryDays}
                onChange={onChange}
              />
            </label>
          </div>
          <label className="muted">
            Shipping policy
            <textarea
              name="shippingPolicy"
              rows={4}
              value={form.shippingPolicy}
              onChange={onChange}
              placeholder="Regions you ship to, packaging notes, delays..."
              style={{ width: "100%", marginTop: 6 }}
            />
          </label>
          <label className="muted">
            Return policy
            <textarea
              name="returnPolicy"
              rows={4}
              value={form.returnPolicy}
              onChange={onChange}
              placeholder="Return window, conditions, refund process..."
              style={{ width: "100%", marginTop: 6 }}
            />
          </label>
          <button type="submit" className="panel-btn" disabled={saving}>
            {saving ? "Saving..." : "Save Shipping Settings"}
          </button>

        </form>
      )}
    </div>
  );
};

export default VendorShipping;
