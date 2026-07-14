import PanelLayout from "./PanelLayout";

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
      { to: "/vendor/profile", label: "Profile", icon: "fa-solid fa-id-card" },
      {
        to: "/vendor/change-password",
        label: "Change Password",
        icon: "fa-solid fa-key",
      },
    ],
  },
];

const VendorLayout = () => (
  <PanelLayout
    brandTitle="MultiCommerce"
    brandSubtitle="Vendor workspace"
    menuItems={vendorMenu}
    homePath="/vendor"
    logoutPath="/vendor/login"
    logoutEndpoint="/vendor/auth/logout"
    theme="light"
  />
);

export default VendorLayout;
