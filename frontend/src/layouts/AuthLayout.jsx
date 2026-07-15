import { Link } from "react-router-dom";

const AuthLayout = ({
  title = "Login",
  subtitle = "Get access to your Orders, Wishlist and Recommendations",
  children,
  wide = false,
}) => {
  return (
    <div className="fk-auth-shell">
      <header className="fk-auth-topbar">
        <Link to="/" className="fk-auth-logo">
          <strong>MultiCommerce</strong>
          <span>Explore Plus</span>
        </Link>
        <nav className="fk-auth-top-links" aria-label="Account">
          <Link to="/customer">Browse shop</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Sign up</Link>
        </nav>
      </header>

      <main className={`fk-auth-card ${wide ? "is-wide" : ""}`}>
        <aside className="fk-auth-aside">
          <div className="fk-auth-aside-glow" aria-hidden="true" />
          <h1>{title}</h1>
          <p>{subtitle}</p>
          <ul className="fk-auth-perks">
            <li>
              <i className="fa-solid fa-truck-fast" aria-hidden="true" />
              Fast delivery across India
            </li>
            <li>
              <i className="fa-solid fa-shield-halved" aria-hidden="true" />
              Secure payments with Razorpay
            </li>
            <li>
              <i className="fa-solid fa-rotate-left" aria-hidden="true" />
              Easy returns on eligible orders
            </li>
          </ul>
          <div className="fk-auth-aside-mark" aria-hidden="true">
            <i className="fa-solid fa-bag-shopping" />
          </div>
        </aside>

        <section className="fk-auth-panel">{children}</section>
      </main>
    </div>
  );
};

export default AuthLayout;
