import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/user/userSlice";
import apiInstance from "../api/apiInstaince";
import { categoryApi } from "../api/services";
import { getCategoryIcon } from "../utils/categoryIcons";
import CustomerSupportChat from "../components/chat/CustomerSupportChat";
import NotificationBell from "../components/notifications/NotificationBell";
import PortalLink from "../components/PortalLink";
import {
  readShopCache,
  writeShopCache,
  SHOP_CACHE_KEYS,
} from "../utils/shopBootstrapCache";

const accountMenu = [
  { to: "/customer/account/profile", label: "My Profile", icon: "fa-solid fa-user" },
  { to: "/customer/orders", label: "Orders", icon: "fa-solid fa-box" },
  { to: "/customer/account/notifications", label: "Notifications", icon: "fa-solid fa-bell" },
  { to: "/customer/payments", label: "Payments", icon: "fa-solid fa-credit-card" },
  { to: "/customer/account/wishlist", label: "Wishlist", icon: "fa-solid fa-heart" },
  { to: "/customer/account/coupons", label: "Coupons", icon: "fa-solid fa-ticket" },
];

const moreMenu = [
  { to: "/customer/info/contact", label: "24x7 Customer Care", icon: "fa-solid fa-headset" },
  { to: "/customer/info/help-center", label: "Help Center", icon: "fa-solid fa-circle-question" },
  { to: "/customer/info/advertise", label: "Advertise", icon: "fa-solid fa-bullhorn" },
  {
    to: "/vendor/register",
    label: "Become a Seller",
    icon: "fa-solid fa-store",
    portal: "vendor",
  },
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
  const [categories, setCategories] = useState(
    () => readShopCache(SHOP_CACHE_KEYS.categories) || []
  );
  const [accountOpen, setAccountOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const accountRef = useRef(null);
  const moreRef = useRef(null);

  useEffect(() => {
    categoryApi
      .list()
      .then((res) => {
        const list = res.data?.data || [];
        setCategories(list);
        writeShopCache(SHOP_CACHE_KEYS.categories, list);
      })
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
    <div className="shop-shell min-h-screen bg-fk-bg text-fk-text font-sans shop-shell--cx">
      <header className="bg-fk-blue text-white sticky top-0 z-[100] shadow-[0_2px_4px_rgba(0,0,0,0.12)]">
        <div className="max-w-[1280px] mx-auto px-5 py-3 flex items-center gap-6 max-[900px]:flex-wrap max-[900px]:gap-3">
          <Link to="/customer" className="no-underline text-white shrink-0">
            <strong className="block text-[1.35rem] italic font-bold tracking-tight leading-none">
              MultiCommerce
            </strong>
            <span className="block text-[0.7rem] text-fk-yellow-accent mt-0.5">Explore Plus</span>
          </Link>

          <form
            className="flex-1 flex max-w-[560px] bg-white rounded-sm overflow-hidden shadow-fk max-[900px]:order-3 max-[900px]:max-w-none max-[900px]:w-full"
            onSubmit={handleSearch}
          >
            <input
              className="flex-1 border-0 outline-none py-3 px-4 text-[0.95rem] font-[inherit] text-fk-text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for products, brands and more"
              aria-label="Search products"
            />
            <button
              type="submit"
              className="border-0 bg-white text-fk-blue px-[18px] cursor-pointer text-lg"
              aria-label="Search"
            >
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            </button>
          </form>

          <div className="flex items-center gap-[22px] ml-auto">
            {isCustomer ? (
              <div className="cx-bell">
                <NotificationBell listPath="/customer/account/notifications" />
              </div>
            ) : null}
            {isCustomer ? (
              <div className={`shop-menu ${accountOpen ? "is-open" : ""}`} ref={accountRef}>
                <button
                  type="button"
                  className="shop-action-link shop-menu-trigger text-white no-underline font-medium text-[0.95rem] inline-flex items-center gap-1.5 relative bg-transparent border-0 cursor-pointer font-[inherit]"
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
                <Link
                  className="text-white no-underline font-medium text-[0.95rem] inline-flex items-center gap-1.5"
                  to="/login"
                  state={{ from: { pathname: "/customer" } }}
                >
                  <i className="fa-solid fa-right-to-bracket" aria-hidden="true" /> Login
                </Link>
                <Link
                  className="text-white no-underline font-medium text-[0.95rem] inline-flex items-center gap-1.5"
                  to="/register"
                >
                  <i className="fa-solid fa-user-plus" aria-hidden="true" /> Sign Up
                </Link>
              </>
            )}

            <div className={`shop-menu ${moreOpen ? "is-open" : ""}`} ref={moreRef}>
              <button
                type="button"
                className="shop-action-link shop-menu-trigger text-white no-underline font-medium text-[0.95rem] inline-flex items-center gap-1.5 relative bg-transparent border-0 cursor-pointer font-[inherit]"
                onClick={toggleMore}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
              >
                More
                <i className={`fa-solid fa-chevron-${moreOpen ? "up" : "down"}`} aria-hidden="true" />
              </button>

              <div className="shop-dropdown shop-dropdown-more" role="menu" hidden={!moreOpen}>
                {moreMenu.map((item) =>
                  item.portal ? (
                    <PortalLink
                      key={item.label}
                      portal={item.portal}
                      to={item.to}
                      className="shop-dropdown-item"
                      role="menuitem"
                      onClick={() => setMoreOpen(false)}
                    >
                      <i className={item.icon} aria-hidden="true" />
                      <span>{item.label}</span>
                    </PortalLink>
                  ) : (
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
                  )
                )}
              </div>
            </div>

            <Link
              className="text-white no-underline font-medium text-[0.95rem] inline-flex items-center gap-1.5 relative"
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

      <nav className="bg-white border-b border-fk-border shadow-fk" aria-label="Categories">
        <div className="max-w-[1280px] mx-auto px-5 pt-3.5 pb-2.5 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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

      <main className="shop-main max-w-[1280px] mx-auto px-4 sm:px-5 pt-3 pb-12">
        {!isCustomer ? (
          <div className="shop-guest-banner">
            Viewing as guest — browse freely.{" "}
            <Link
              to="/login"
              state={{ from: { pathname: "/customer" } }}
            >
              Login
            </Link>{" "}
            to use cart, orders, and account.
          </div>
        ) : null}
        <Outlet />
      </main>

      <footer className="bg-fk-footer text-white mt-6 px-5 pt-9 pb-6">
        <div className="max-w-[1280px] mx-auto grid grid-cols-4 gap-6 text-sm max-[900px]:grid-cols-1">
          <div>
            <h4 className="m-0 mb-3 text-fk-muted text-xs uppercase tracking-wide">About</h4>
            <Link to="/customer/info/about" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              About Us
            </Link>
            <Link to="/customer/info/careers" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              Careers
            </Link>
            <Link to="/customer/info/press" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              Press
            </Link>
            <Link to="/customer/info/sitemap" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              Sitemap
            </Link>
          </div>
          <div>
            <h4 className="m-0 mb-3 text-fk-muted text-xs uppercase tracking-wide">Help</h4>
            <Link
              to={isCustomer ? "/customer/orders" : "/login"}
              state={isCustomer ? undefined : { from: { pathname: "/customer/orders" } }}
              className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100"
            >
              Track Order
            </Link>
            <Link
              to={isCustomer ? "/customer/payments" : "/login"}
              state={isCustomer ? undefined : { from: { pathname: "/customer/payments" } }}
              className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100"
            >
              My Payments
            </Link>
            <Link to="/customer/info/shipping" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              Shipping
            </Link>
            <Link to="/customer/info/cancellation" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              Cancellation
            </Link>
            <Link to="/customer/info/returns" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              Returns
            </Link>
            <Link to="/customer/info/faq" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              FAQ
            </Link>
            <Link to="/customer/info/payments" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              Payments Help
            </Link>
            <Link to="/customer/info/contact" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              Contact Us
            </Link>
          </div>
          <div>
            <h4 className="m-0 mb-3 text-fk-muted text-xs uppercase tracking-wide">Policy</h4>
            <Link to="/customer/info/returns" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              Return Policy
            </Link>
            <Link to="/customer/info/terms" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              Terms of Use
            </Link>
            <Link to="/customer/info/privacy" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              Privacy
            </Link>
            <Link to="/customer/info/cancellation" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              Cancellation Policy
            </Link>
          </div>
          <div>
            <h4 className="m-0 mb-3 text-fk-muted text-xs uppercase tracking-wide">Mail Us</h4>
            <p className="block mb-2 text-white opacity-90 m-0">MultiCommerce Internet Pvt Ltd</p>
            <p className="block mb-2 text-white opacity-90 m-0">Ahmedabad, Gujarat, India</p>
            <Link to="/customer/info/contact" className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100">
              support@multicommerce.local
            </Link>
            <Link
              to={isCustomer ? "/customer/account/profile" : "/login"}
              state={isCustomer ? undefined : { from: { pathname: "/customer/account/profile" } }}
              className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100"
            >
              My Account
            </Link>
            <Link
              to={isCustomer ? "/customer/cart" : "/login"}
              state={isCustomer ? undefined : { from: { pathname: "/customer/cart" } }}
              className="block mb-2 text-white no-underline opacity-90 hover:underline hover:opacity-100"
            >
              Cart
            </Link>
          </div>
        </div>
        <div className="max-w-[1280px] mx-auto mt-7 pt-5 border-t border-white/10 flex flex-wrap gap-x-7 gap-y-[18px] items-center text-sm">
          <PortalLink
            portal="vendor"
            to="/vendor/register"
            className="inline-flex items-center gap-2 text-white no-underline opacity-95 hover:underline"
          >
            <i className="fa-solid fa-store" aria-hidden="true" /> Become a Seller
          </PortalLink>
          <Link to="/customer/info/advertise" className="inline-flex items-center gap-2 text-white no-underline opacity-95 hover:underline">
            <i className="fa-solid fa-bullhorn" aria-hidden="true" /> Advertise
          </Link>
          <Link to="/customer/info/gift-cards" className="inline-flex items-center gap-2 text-white no-underline opacity-95 hover:underline">
            <i className="fa-solid fa-gift" aria-hidden="true" /> Gift Cards
          </Link>
          <Link to="/customer/info/help-center" className="inline-flex items-center gap-2 text-white no-underline opacity-95 hover:underline">
            <i className="fa-solid fa-circle-question" aria-hidden="true" /> Help Center
          </Link>
          <span className="ml-auto opacity-75">© {new Date().getFullYear()} MultiCommerce.com</span>
        </div>
      </footer>

      <CustomerSupportChat />
    </div>
  );
};

export default CustomerLayout;
