import PanelLayout from "./PanelLayout";

const customerMenu = [
  { to: "/customer", label: "Shop", icon: "🏠", end: true },
  { to: "/customer/stores", label: "Stores", icon: "🏪" },
  { to: "/customer/products", label: "Products", icon: "🛒" },
  { to: "/customer/cart", label: "Cart", icon: "🧺", showCartBadge: true },
  { to: "/customer/orders", label: "My Orders", icon: "📦" },
  { to: "/customer/profile", label: "Profile", icon: "👤" },
];

const CustomerLayout = () => (
  <PanelLayout
    brandTitle="MultiCommerce"
    brandSubtitle="Customer Shop"
    menuItems={customerMenu}
    homePath="/customer"
  />
);

export default CustomerLayout;
