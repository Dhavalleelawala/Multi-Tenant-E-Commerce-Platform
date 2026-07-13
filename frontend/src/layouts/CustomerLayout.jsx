import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/user/userSlice";
import apiInstance from "../api/apiInstaince";
import { categoryApi } from "../api/services";
import { getCategoryIcon } from "../utils/categoryIcons";
import "./ShopLayout.css";

const accountMenu = [
  { to: "/customer/account/profile", label: "My Profile", icon: "fa-solid fa-user" },
  { to: "/customer/account/plus", label: "MultiCommerce Plus Zone", icon: "fa-solid fa-plus" },
  { to: "/customer/orders", label: "Orders", icon: "fa-solid fa-box" },
  { to: "/customer/payments", label: "Payments", icon: "fa-solid fa-credit-card" },
  { to: "/customer/account/wishlist", label: "Wishlist", icon: "fa-solid fa-heart" },
  { to: "/customer/account/rewards", label: "Rewards", icon: "fa-solid fa-gift" },
  { to: "/customer/account/gift-cards", label: "Gift Cards", icon: "fa-solid fa-credit-card" },
];

const moreMenu = [
  { to: "/customer/info/contact", label: "24x7 Customer Care", icon: "fa-solid fa-headset" },
  { to: "/customer/info/advertise", label: "Advertise", icon: "fa-solid fa-bullhorn" },
  { to: "/customer/info/download-app", label: "Download App", icon: "fa-solid fa-download" },
  { to: "/vendor/register", label: "Become a Seller", icon: "fa-solid fa-store" },
];

const CustomerLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const isAuthenticated = useSelector((state) => state.user.isAuthenticated);
  const token = useSelector((state) => state.user.token);
  const isCustomer = Boolean(isAuthenticated && token && user?.role === "customer");
  const cartCount = useSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
  );
  const wishlistCount = useSelector((state) => state.wishlist.items.length);
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [accountOpen, setAccountOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const accountRef = useRef(null);
  const moreRef = useRef(null);

  useEffect(() => {
    categoryApi
      .list()
      .then((res) => setCategories(res.data?.data || []))
      .catch(console.error);
  }, []);

  useEffect(() => {
    function onDocClick(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
      if (moreRef.current && !moreRef.current.contains(event.target)) {
        setMoreOpen(false);
      }
    }

    function onEsc(event) {
      if (event.key === "Escape") {
        setAccountOpen(false);
        setMoreOpen(false);
      }
    }

    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  async function handleLogout() {
    try {
      await apiInstance.post("/auth/logout");
    } catch {
      // ignore network errors on logout
    } finally {
      setAccountOpen(false);
      dispatch(logout());
      navigate("/login");
    }
  }

  function handleSearch(event) {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/customer/products?q=${encodeURIComponent(q)}` : "/customer/products");
  }

  function toggleAccount() {
    setAccountOpen((open) => !open);
    setMoreOpen(false);
  }

  function toggleMore() {
    setMoreOpen((open) => !open);
    setAccountOpen(false);
  }

  return (
    <div className="shop-shell">
      <header className="shop-topbar">
        <div className="shop-topbar-inner">
          <Link to="/customer" className="shop-logo">
            <strong>MultiCommerce</strong>
            <span>Explore Plus</span>
          </Link>

          <form className="shop-search" onSubmit={handleSearch}>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for products, brands and more"
              aria-label="Search products"
            />
            <button type="submit" aria-label="Search">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            </button>
          </form>

          <div className="shop-actions">
            {isCustomer ? (
              <div className={`shop-menu ${accountOpen ? "is-open" : ""}`} ref={accountRef}>
                <button
                  type="button"
                  className="shop-action-link shop-menu-trigger"
                  onClick={toggleAccount}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                >
                  <i className="fa-solid fa-user" aria-hidden="true" />
                  {user?.firstName || "Account"}
                  <i className={`fa-solid fa-chevron-${accountOpen ? "up" : "down"}`} aria-hidden="true" />
                </button>

                <div className="shop-dropdown" role="menu" hidden={!accountOpen}>
                  <div className="shop-dropdown-hello">
                    <p>Hello, {user?.firstName || "Customer"}</p>
                    <Link to="/customer/account/profile" onClick={() => setAccountOpen(false)}>
                      My Account
                    </Link>
                  </div>
                  {accountMenu.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="shop-dropdown-item"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                    >
                      <i className={item.icon} aria-hidden="true" />
                      <span>{item.label}</span>
                      {item.label === "Wishlist" && wishlistCount > 0 ? (
                        <em>{wishlistCount}</em>
                      ) : null}
                    </Link>
                  ))}
                  <button type="button" className="shop-dropdown-item" role="menuitem" onClick={handleLogout}>
                    <i className="fa-solid fa-power-off" aria-hidden="true" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Link className="shop-action-link" to="/login" state={{ from: { pathname: "/customer" } }}>
                  <i className="fa-solid fa-right-to-bracket" aria-hidden="true" /> Login
                </Link>
                <Link className="shop-action-link" to="/register">
                  <i className="fa-solid fa-user-plus" aria-hidden="true" /> Sign Up
                </Link>
              </>
            )}

            <div className={`shop-menu ${moreOpen ? "is-open" : ""}`} ref={moreRef}>
              <button
                type="button"
                className="shop-action-link shop-menu-trigger"
                onClick={toggleMore}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
              >
                More
                <i className={`fa-solid fa-chevron-${moreOpen ? "up" : "down"}`} aria-hidden="true" />
              </button>

              <div className="shop-dropdown shop-dropdown-more" role="menu" hidden={!moreOpen}>
                {moreMenu.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="shop-dropdown-item"
                    role="menuitem"
                    onClick={() => setMoreOpen(false)}
                  >
                    <i className={item.icon} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </div>

            <Link
              className="shop-action-link"
              to={isCustomer ? "/customer/cart" : "/login"}
              state={isCustomer ? undefined : { from: { pathname: "/customer/cart" } }}
            >
              <i className="fa-solid fa-cart-shopping" aria-hidden="true" /> Cart
              {isCustomer && cartCount > 0 ? (
                <span className="shop-cart-badge">{cartCount}</span>
              ) : null}
            </Link>
          </div>
        </div>
      </header>

      <nav className="shop-category-bar" aria-label="Categories">
        <div className="shop-category-inner">
          <NavLink to="/customer/products" end className="shop-cat-item">
            <div className="icon">
              <i className="fa-solid fa-bolt" aria-hidden="true" />
            </div>
            <p>All</p>
          </NavLink>
          {categories.map((cat) => (
            <NavLink
              key={cat._id}
              to={`/customer/products?category=${cat.slug}`}
              className="shop-cat-item"
            >
              <div className="icon">
                <i className={getCategoryIcon(cat.slug)} aria-hidden="true" />
              </div>
              <p>{cat.name}</p>
            </NavLink>
          ))}
          <NavLink
            to={isCustomer ? "/customer/stores" : "/login"}
            state={isCustomer ? undefined : { from: { pathname: "/customer/stores" } }}
            className="shop-cat-item"
          >
            <div className="icon">
              <i className="fa-solid fa-store" aria-hidden="true" />
            </div>
            <p>Stores</p>
          </NavLink>
        </div>
      </nav>

      <main className="shop-main">
        {!isCustomer ? (
          <div className="shop-guest-banner">
            Viewing as guest — you can browse products.{" "}
            <Link to="/login" state={{ from: { pathname: "/customer" } }}>
              Login
            </Link>{" "}
            to use cart, orders, and account.
          </div>
        ) : null}
        <Outlet />
      </main>

      <footer className="shop-footer">
        <div className="shop-footer-inner">
          <div>
            <h4>About</h4>
            <Link to="/customer/info/about">About Us</Link>
            <Link to="/customer/info/careers">Careers</Link>
            <Link to="/customer/info/press">Press</Link>
            <Link to="/customer/info/sitemap">Sitemap</Link>
          </div>
          <div>
            <h4>Help</h4>
            <Link
              to={isCustomer ? "/customer/orders" : "/login"}
              state={isCustomer ? undefined : { from: { pathname: "/customer/orders" } }}
            >
              Track Order
            </Link>
            <Link
              to={isCustomer ? "/customer/payments" : "/login"}
              state={isCustomer ? undefined : { from: { pathname: "/customer/payments" } }}
            >
              My Payments
            </Link>
            <Link to="/customer/info/shipping">Shipping</Link>
            <Link to="/customer/info/cancellation">Cancellation</Link>
            <Link to="/customer/info/returns">Returns</Link>
            <Link to="/customer/info/faq">FAQ</Link>
            <Link to="/customer/info/payments">Payments Help</Link>
            <Link to="/customer/info/contact">Contact Us</Link>
          </div>
          <div>
            <h4>Policy</h4>
            <Link to="/customer/info/returns">Return Policy</Link>
            <Link to="/customer/info/terms">Terms of Use</Link>
            <Link to="/customer/info/privacy">Privacy</Link>
            <Link to="/customer/info/cancellation">Cancellation Policy</Link>
          </div>
          <div>
            <h4>Mail Us</h4>
            <p>MultiCommerce Internet Pvt Ltd</p>
            <p>Ahmedabad, Gujarat, India</p>
            <Link to="/customer/info/contact">support@multicommerce.local</Link>
            <Link
              to={isCustomer ? "/customer/account/profile" : "/login"}
              state={isCustomer ? undefined : { from: { pathname: "/customer/account/profile" } }}
            >
              My Account
            </Link>
            <Link
              to={isCustomer ? "/customer/cart" : "/login"}
              state={isCustomer ? undefined : { from: { pathname: "/customer/cart" } }}
            >
              Cart
            </Link>
          </div>
        </div>
        <div className="shop-footer-bottom">
          <Link to="/vendor/register">
            <i className="fa-solid fa-store" aria-hidden="true" /> Become a Seller
          </Link>
          <Link to="/customer/info/advertise">
            <i className="fa-solid fa-bullhorn" aria-hidden="true" /> Advertise
          </Link>
          <Link to="/customer/info/gift-cards">
            <i className="fa-solid fa-gift" aria-hidden="true" /> Gift Cards
          </Link>
          <Link to="/customer/info/help-center">
            <i className="fa-solid fa-circle-question" aria-hidden="true" /> Help Center
          </Link>
          <span>© {new Date().getFullYear()} MultiCommerce.com</span>
        </div>
      </footer>
    </div>
  );
};

export default CustomerLayout;
