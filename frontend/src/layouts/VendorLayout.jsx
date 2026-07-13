import PanelLayout from "./PanelLayout";

const vendorMenu = [
  { to: "/vendor", label: "Overview", icon: "🏠", end: true },
  { to: "/vendor/store", label: "My Store", icon: "🏪" },
  { to: "/vendor/products", label: "Products", icon: "🛒" },
  { to: "/vendor/orders", label: "Orders", icon: "📦" },
  { to: "/vendor/inventory", label: "Inventory", icon: "📋" },
  { to: "/vendor/profile", label: "Profile", icon: "👤" },
];

const VendorLayout = () => (
  <PanelLayout
    brandTitle="MultiCommerce"
    brandSubtitle="Vendor Panel"
    menuItems={vendorMenu}
    homePath="/vendor"
  />
);

export default VendorLayout;
