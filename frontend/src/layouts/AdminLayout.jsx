import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/user/userSlice";
import apiInstance from "../api/apiInstaince";
import "./AdminLayout.css";

const menuItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "📊" },
  { to: "/admin/users", label: "Users", icon: "👥" },
  { to: "/admin/stores", label: "Stores", icon: "🏪" },
  { to: "/admin/products", label: "Products", icon: "🛒" },
  { to: "/admin/orders", label: "Orders", icon: "📦" },
  { to: "/admin/inventory", label: "Inventory", icon: "📋" },
  { to: "/admin/sales", label: "Sales", icon: "💰" },
  { to: "/admin/customers", label: "Customers", icon: "🧑‍💼" },
  { to: "/admin/payments", label: "Payments", icon: "💳" },
  { to: "/admin/reports", label: "Reports", icon: "📈" },
  { to: "/admin/settings", label: "Settings", icon: "⚙️" },
];

const AdminLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);

  async function handleLogout() {
    try {
      await apiInstance.post("/auth/logout");
    } catch {
      // clear local session even if API fails
    } finally {
      dispatch(logout());
      navigate("/login");
    }
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <h1>MultiCommerce</h1>
          <p>Admin Panel</p>
        </div>

        <nav className="admin-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? "admin-nav-link active" : "admin-nav-link"
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-greeting">Welcome back</p>
            <h2>
              {user?.firstName || "Admin"} {user?.lastName || ""}
            </h2>
          </div>
          <button type="button" className="admin-logout" onClick={handleLogout}>
            Logout
          </button>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
