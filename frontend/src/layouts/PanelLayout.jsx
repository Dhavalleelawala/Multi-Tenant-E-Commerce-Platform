import { Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/user/userSlice";
import apiInstance from "../api/apiInstaince";
import SidebarNav from "../components/SidebarNav";
import "./PanelLayout.css";

const PanelLayout = ({
  brandTitle,
  brandSubtitle,
  menuItems,
  homePath,
  logoutPath = "/login",
  logoutEndpoint = "/auth/logout",
  theme = "dark",
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const cartCount = useSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  async function handleLogout() {
    try {
      await apiInstance.post(logoutEndpoint);
    } catch {
      // ignore
    } finally {
      dispatch(logout());
      navigate(logoutPath);
    }
  }

  return (
    <div className={`panel-shell ${theme === "light" ? "panel-shell--light" : ""}`}>
      <aside className="panel-sidebar">
        <div className="panel-brand">
          <h1>{brandTitle}</h1>
          <p>{brandSubtitle}</p>
        </div>
        <SidebarNav menuItems={menuItems} cartCount={cartCount} />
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
