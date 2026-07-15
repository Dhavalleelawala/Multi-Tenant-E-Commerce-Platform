/**
 * Vendor workspace shell — menu + light/dark theme synced to document body.
 * Details: docs/05-FRONTEND-ARCHITECTURE.md
 */
import PanelLayout from "./PanelLayout";
import usePanelTheme from "../hooks/usePanelTheme";
import "./VendorWorkspace.css";

const vendorMenu = [
  { to: "/vendor", label: "Overview", icon: "fa-solid fa-house", end: true },
  {
    type: "group",
    id: "store",
    label: "My Store",
    icon: "fa-solid fa-store",
    children: [
      { to: "/vendor/store", label: "Store Profile", icon: "fa-solid fa-shop" },
      { to: "/vendor/shipping", label: "Shipping & Returns", icon: "fa-solid fa-truck" },
    ],
  },
  {
    type: "group",
    id: "catalog",
    label: "Catalog",
    icon: "fa-solid fa-boxes-stacked",
    children: [
      { to: "/vendor/products", label: "Products", icon: "fa-solid fa-cart-shopping" },
      {
        to: "/vendor/product-table",
        label: "All Products",
        icon: "fa-solid fa-table",
      },
      { to: "/vendor/inventory", label: "Inventory", icon: "fa-solid fa-clipboard-list" },
      { to: "/vendor/alerts", label: "Low Stock Alerts", icon: "fa-solid fa-bell" },
    ],
  },
  {
    type: "group",
    id: "sales",
    label: "Sales",
    icon: "fa-solid fa-bag-shopping",
    children: [
      { to: "/vendor/orders", label: "Orders", icon: "fa-solid fa-box" },
      { to: "/vendor/payments", label: "Payments", icon: "fa-solid fa-credit-card" },
      { to: "/vendor/coupons", label: "Coupons", icon: "fa-solid fa-ticket" },
    ],
  },
  {
    type: "group",
    id: "engagement",
    label: "Engagement",
    icon: "fa-solid fa-comments",
    children: [
      { to: "/vendor/support", label: "Customer Support", icon: "fa-solid fa-headset" },
      { to: "/vendor/reviews", label: "Reviews", icon: "fa-solid fa-star" },
      { to: "/vendor/marketing", label: "Home Marketing", icon: "fa-solid fa-images" },
    ],
  },
  {
    type: "group",
    id: "account",
    label: "Account",
    icon: "fa-solid fa-user",
    children: [
      { to: "/vendor/settings", label: "Settings", icon: "fa-solid fa-sliders" },
      { to: "/vendor/profile", label: "Profile", icon: "fa-solid fa-id-card" },
      {
        to: "/vendor/change-password",
        label: "Change Password",
        icon: "fa-solid fa-key",
      },
    ],
  },
];

const VendorLayout = () => {
  const { theme, setTheme, toggleTheme } = usePanelTheme(
    "vendor-panel-theme",
    "light",
    { applyToDocument: true }
  );

  return (
    <PanelLayout
      brandTitle="MultiCommerce"
      brandSubtitle="Vendor workspace"
      brandIcon="fa-solid fa-store"
      menuItems={vendorMenu}
      homePath="/vendor"
      logoutPath="/vendor/login"
      logoutEndpoint="/vendor/auth/logout"
      theme={theme}
      onThemeToggle={toggleTheme}
      settingsPath="/vendor/settings"
      shellClassName="vendor-workspace"
      outletContext={{ theme, setTheme, toggleTheme }}
    />
  );
};

export default VendorLayout;
