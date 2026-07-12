import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/user/userSlice";
import apiInstance from "../api/apiInstaince";
import "./PanelLayout.css";

const PanelLayout = ({
  brandTitle,
  brandSubtitle,
  menuItems,
  homePath,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const cartCount = useSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  async function handleLogout() {
    try {
      await apiInstance.post("/auth/logout");
    } catch {
      // ignore
    } finally {
      dispatch(logout());
      navigate("/login");
    }
  }

  return (
    <div className="panel-shell">
      <aside className="panel-sidebar">
        <div className="panel-brand">
          <h1>{brandTitle}</h1>
          <p>{brandSubtitle}</p>
        </div>

        <nav className="panel-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive ? "panel-nav-link active" : "panel-nav-link"
              }
            >
              <span>{item.icon}</span>
              {item.label}
              {item.showCartBadge && cartCount > 0 ? (
                <em className="panel-badge">{cartCount}</em>
              ) : null}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="panel-main">
        <header className="panel-topbar">
          <div>
            <p className="panel-greeting">Signed in as</p>
            <h2>
              {user?.firstName || "User"} {user?.lastName || ""}
            </h2>
          </div>
          <div className="panel-actions">
            <button type="button" className="panel-ghost" onClick={() => navigate(homePath)}>
              Home
            </button>
            <button type="button" className="panel-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        <main className="panel-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default PanelLayout;
