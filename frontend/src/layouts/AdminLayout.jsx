import { Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/user/userSlice";
import apiInstance from "../api/apiInstaince";
import SidebarNav from "../components/SidebarNav";
import "../styles/panel.css";

const menuItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "fa-solid fa-chart-pie" },
  {
    type: "group",
    id: "people",
    label: "People",
    icon: "fa-solid fa-users",
    children: [
      { to: "/admin/users", label: "All Users", icon: "fa-solid fa-user-gear" },
      { to: "/admin/customers", label: "Customers", icon: "fa-solid fa-user-tie" },
    ],
  },
  {
    type: "group",
    id: "catalog",
    label: "Catalog",
    icon: "fa-solid fa-boxes-stacked",
    children: [
      { to: "/admin/stores", label: "Stores", icon: "fa-solid fa-store" },
      { to: "/admin/products", label: "Products", icon: "fa-solid fa-cart-shopping" },
      { to: "/admin/categories", label: "Categories", icon: "fa-solid fa-tags" },
      { to: "/admin/inventory", label: "Inventory", icon: "fa-solid fa-clipboard-list" },
      { to: "/admin/alerts", label: "Stock Alerts", icon: "fa-solid fa-bell" },
    ],
  },
  {
    type: "group",
    id: "commerce",
    label: "Commerce",
    icon: "fa-solid fa-bag-shopping",
    children: [
      { to: "/admin/orders", label: "Orders", icon: "fa-solid fa-box" },
      { to: "/admin/payments", label: "Payments", icon: "fa-solid fa-credit-card" },
      { to: "/admin/sales", label: "Sales", icon: "fa-solid fa-indian-rupee-sign" },
      { to: "/admin/coupons", label: "Coupons", icon: "fa-solid fa-ticket" },
    ],
  },
  {
    type: "group",
    id: "insights",
    label: "Insights",
    icon: "fa-solid fa-chart-line",
    children: [
      { to: "/admin/reports", label: "Reports", icon: "fa-solid fa-file-lines" },
      { to: "/admin/reviews", label: "Reviews", icon: "fa-solid fa-star" },
      { to: "/admin/marketing", label: "Home Marketing", icon: "fa-solid fa-images" },
    ],
  },
  {
    type: "group",
    id: "system",
    label: "System",
    icon: "fa-solid fa-gear",
    children: [
      { to: "/admin/settings", label: "Settings", icon: "fa-solid fa-sliders" },
      { to: "/admin/profile", label: "Profile", icon: "fa-solid fa-id-card" },
      {
        to: "/admin/change-password",
        label: "Change Password",
        icon: "fa-solid fa-key",
      },
    ],
  },
];

const AdminLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);

  async function handleLogout() {
    try {
      await apiInstance.post("/admin/auth/logout");
    } catch {
      // clear local session even if API fails
    } finally {
      dispatch(logout());
      navigate("/admin/login");
    }
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <h1>MultiCommerce</h1>
          <p>Admin Panel</p>
        </div>
        <SidebarNav menuItems={menuItems} />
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
            <i className="fa-solid fa-right-from-bracket" aria-hidden="true" /> Logout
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
