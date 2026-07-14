import { Link, useOutletContext } from "react-router-dom";

const THEMES = [
  {
    id: "light",
    title: "Light",
    blurb: "Bright workspace for daytime catalog and order work.",
    icon: "fa-solid fa-sun",
  },
  {
    id: "dark",
    title: "Dark",
    blurb: "Lower glare for long evenings managing inventory.",
    icon: "fa-solid fa-moon",
  },
];

const VendorSettings = () => {
  const { theme, setTheme } = useOutletContext() || {};

  return (
    <div className="stack-gap vendor-settings">
      <div>
        <h2 className="page-title">Settings</h2>
        <p className="page-subtitle">
          Personalize your vendor workspace appearance and shortcuts.
        </p>
      </div>

      <section className="form-card vendor-settings-section">
        <div className="vendor-settings-head">
          <div>
            <h3>Appearance</h3>
            <p className="muted" style={{ marginBottom: 0 }}>
              Theme applies across the vendor panel and is saved on this device.
            </p>
          </div>
          <span className="status-chip vendor-theme-chip">
            {theme === "dark" ? "Dark mode" : "Light mode"}
          </span>
        </div>

        <div className="vendor-theme-grid" role="radiogroup" aria-label="Theme">
          {THEMES.map((opt) => {
            const selected = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`vendor-theme-card${selected ? " is-selected" : ""}`}
                onClick={() => setTheme?.(opt.id)}
              >
                <span className="vendor-theme-preview" data-preview={opt.id}>
                  <i className={opt.icon} aria-hidden="true" />
                </span>
                <span className="vendor-theme-copy">
                  <strong>{opt.title}</strong>
                  <span className="muted">{opt.blurb}</span>
                </span>
                {selected ? (
                  <i className="fa-solid fa-circle-check vendor-theme-check" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      <section className="form-card vendor-settings-section">
        <h3>Quick links</h3>
        <p className="muted">Jump to common workspace tools.</p>
        <div className="vendor-settings-links">
          <Link className="panel-btn secondary" to="/vendor/store">
            Store profile
          </Link>
          <Link className="panel-btn secondary" to="/vendor/product-table">
            All products
          </Link>
          <Link className="panel-btn secondary" to="/vendor/orders">
            Orders
          </Link>
          <Link className="panel-btn secondary" to="/vendor/profile">
            My profile
          </Link>
          <Link className="panel-btn secondary" to="/vendor/change-password">
            Change password
          </Link>
        </div>
      </section>
    </div>
  );
};

export default VendorSettings;
