/**
 * App routes — customer shop, vendor workspace, admin panel.
 * ProtectedRoute enforces roles; bootstrapSession restores JWT on load.
 * Architecture: docs/05-FRONTEND-ARCHITECTURE.md
 */
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import ToastContainer from "./components/notifications/ToastContainer";
import { bootstrapSession } from "./api/apiInstaince";
import Register from "./pages/authentication/Register/Register";
import Login from "./pages/authentication/login/Login";
import ForgotPassword from "./pages/authentication/ForgotPassword/ForgotPassword";
import ResetPassword from "./pages/authentication/ResetPassword/ResetPassword";
import VerifyEmail from "./pages/authentication/VerifyEmail/VerifyEmail";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./layouts/AdminLayout";
import VendorLayout from "./layouts/VendorLayout";
import CustomerLayout from "./layouts/CustomerLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminStores from "./pages/admin/AdminStores";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminInventory from "./pages/admin/AdminInventory";
import AdminSales from "./pages/admin/AdminSales";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminReports from "./pages/admin/AdminReports";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminSetup from "./pages/admin/AdminSetup";
import VendorLogin from "./pages/vendor/VendorLogin";
import VendorRegister from "./pages/vendor/VendorRegister";
import StockAlerts from "./pages/shared/StockAlerts";
import CouponsManager from "./pages/shared/CouponsManager";
import ReviewsHub from "./pages/shared/ReviewsHub";
import MarketingBanners from "./pages/shared/MarketingBanners";
import VendorShipping from "./pages/vendor/VendorShipping";
import Home from "./pages/Home";
import VendorOverview from "./pages/vendor/VendorOverview";
import VendorStore from "./pages/vendor/VendorStore";
import VendorProducts from "./pages/vendor/VendorProducts";
import VendorOrders from "./pages/vendor/VendorOrders";
import VendorInventory from "./pages/vendor/VendorInventory";
import VendorProductTable from "./pages/vendor/VendorProductTable";
import VendorSettings from "./pages/vendor/VendorSettings";
import CustomerHome from "./pages/customer/CustomerHome";
import CustomerStores from "./pages/customer/CustomerStores";
import CustomerStoreDetail from "./pages/customer/CustomerStoreDetail";
import CustomerProducts from "./pages/customer/CustomerProducts";
import CustomerProductDetail from "./pages/customer/CustomerProductDetail";
import CustomerCart from "./pages/customer/CustomerCart";
import CustomerOrders from "./pages/customer/CustomerOrders";
import CustomerPayments from "./pages/customer/CustomerPayments";
import CustomerAccountLayout from "./pages/customer/account/CustomerAccountLayout";
import VendorPayments from "./pages/vendor/VendorPayments";
import AccountProfile from "./pages/customer/account/AccountProfile";
import AccountAddresses from "./pages/customer/account/AccountAddresses";
import AccountWishlist from "./pages/customer/account/AccountWishlist";
import AccountNotifications from "./pages/customer/account/AccountNotifications";
import AccountCoupons from "./pages/customer/account/AccountCoupons";
import AccountPlaceholder from "./pages/customer/account/AccountPlaceholder";
import {
  AboutPage,
  CareersPage,
  PressPage,
  ContactPage,
  ReturnPolicyPage,
  TermsPage,
  PrivacyPage,
  ShippingPage,
  CancellationPage,
  FAQPage,
  PaymentsHelpPage,
  AdvertisePage,
  DownloadAppPage,
  GiftCardsInfoPage,
  HelpCenterPage,
  SitemapPage,
} from "./pages/customer/info/FooterPages";
import ProfilePage from "./pages/shared/ProfilePage";
import ChangePasswordPage from "./pages/shared/ChangePasswordPage";

const App = () => {
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    let active = true;
    const hasSession =
      Boolean(localStorage.getItem("token")) || Boolean(localStorage.getItem("user"));

    if (!hasSession) {
      setSessionReady(true);
      return undefined;
    }

    bootstrapSession()
      .catch(() => false)
      .finally(() => {
        if (active) setSessionReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  if (!sessionReady) {
    return (
      <div style={{ padding: 24, textAlign: "center", color: "#565656" }}>
        Restoring your session…
      </div>
    );
  }

  return (
    <BrowserRouter>
      <ToastContainer />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword portal="customer" />} />
        <Route path="/resetPassword/:token" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/setup" element={<AdminSetup />} />
        <Route
          path="/admin/forgot-password"
          element={<ForgotPassword portal="admin" />}
        />
        <Route path="/vendor/login" element={<VendorLogin />} />
        <Route path="/vendor/register" element={<VendorRegister />} />
        <Route
          path="/vendor/forgot-password"
          element={<ForgotPassword portal="vendor" />}
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["superAdmin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="stores" element={<AdminStores />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="alerts" element={<StockAlerts scope="admin" />} />
          <Route path="sales" element={<AdminSales />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="coupons" element={<CouponsManager role="admin" />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="reviews" element={<ReviewsHub scope="admin" />} />
          <Route path="marketing" element={<MarketingBanners scope="admin" />} />
          <Route path="settings" element={<AdminSettings />} />
          <Route path="profile" element={<ProfilePage roleLabel="Admin" />} />
          <Route
            path="change-password"
            element={
              <ChangePasswordPage
                roleLabel="Admin"
                loginPath="/admin/login"
                logoutEndpoint="/admin/auth/logout"
              />
            }
          />
        </Route>

        <Route
          path="/vendor"
          element={
            <ProtectedRoute roles={["vendor"]}>
              <VendorLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<VendorOverview />} />
          <Route path="store" element={<VendorStore />} />
          <Route path="shipping" element={<VendorShipping />} />
          <Route path="products" element={<VendorProducts />} />
          <Route path="product-table" element={<VendorProductTable />} />
          <Route path="orders" element={<VendorOrders />} />
          <Route path="payments" element={<VendorPayments />} />
          <Route path="inventory" element={<VendorInventory />} />
          <Route path="alerts" element={<StockAlerts scope="vendor" />} />
          <Route path="coupons" element={<CouponsManager role="vendor" />} />
          <Route path="reviews" element={<ReviewsHub scope="vendor" />} />
          <Route path="marketing" element={<MarketingBanners scope="vendor" />} />
          <Route path="settings" element={<VendorSettings />} />
          <Route path="profile" element={<ProfilePage roleLabel="Vendor" />} />
          <Route
            path="change-password"
            element={
              <ChangePasswordPage
                roleLabel="Vendor"
                loginPath="/vendor/login"
                logoutEndpoint="/vendor/auth/logout"
              />
            }
          />
        </Route>

        <Route path="/customer" element={<CustomerLayout />}>
          <Route index element={<CustomerHome />} />
          <Route path="products" element={<CustomerProducts />} />
          <Route path="products/:id" element={<CustomerProductDetail />} />
          <Route path="info/about" element={<AboutPage />} />
          <Route path="info/careers" element={<CareersPage />} />
          <Route path="info/press" element={<PressPage />} />
          <Route path="info/contact" element={<ContactPage />} />
          <Route path="info/returns" element={<ReturnPolicyPage />} />
          <Route path="info/terms" element={<TermsPage />} />
          <Route path="info/privacy" element={<PrivacyPage />} />
          <Route path="info/shipping" element={<ShippingPage />} />
          <Route path="info/cancellation" element={<CancellationPage />} />
          <Route path="info/faq" element={<FAQPage />} />
          <Route path="info/payments" element={<PaymentsHelpPage />} />
          <Route path="info/advertise" element={<AdvertisePage />} />
          <Route path="info/download-app" element={<DownloadAppPage />} />
          <Route path="info/gift-cards" element={<GiftCardsInfoPage />} />
          <Route path="info/help-center" element={<HelpCenterPage />} />
          <Route path="info/sitemap" element={<SitemapPage />} />

          <Route element={<ProtectedRoute roles={["customer"]} />}>
            <Route path="stores" element={<CustomerStores />} />
            <Route path="stores/:id" element={<CustomerStoreDetail />} />
            <Route path="cart" element={<CustomerCart />} />
            <Route path="orders" element={<CustomerOrders />} />
            <Route path="payments" element={<CustomerPayments />} />
            <Route path="profile" element={<Navigate to="/customer/account/profile" replace />} />
            <Route path="account" element={<CustomerAccountLayout />}>
              <Route index element={<Navigate to="profile" replace />} />
              <Route path="profile" element={<AccountProfile />} />
              <Route path="addresses" element={<AccountAddresses />} />
              <Route
                path="pan"
                element={
                  <AccountPlaceholder
                    title="PAN Card Information"
                    description="Add your PAN details for invoice and tax purposes."
                    icon="fa-solid fa-id-card"
                  />
                }
              />
              <Route
                path="gift-cards"
                element={
                  <AccountPlaceholder
                    title="Gift Cards"
                    description="Buy or redeem MultiCommerce gift cards here."
                    icon="fa-solid fa-gift"
                  />
                }
              />
              <Route
                path="saved-upi"
                element={
                  <AccountPlaceholder
                    title="Saved UPI"
                    description="Your saved UPI IDs will appear here for faster checkout."
                    icon="fa-solid fa-building-columns"
                  />
                }
              />
              <Route
                path="saved-cards"
                element={
                  <AccountPlaceholder
                    title="Saved Cards"
                    description="Manage debit and credit cards saved for payment."
                    icon="fa-solid fa-credit-card"
                  />
                }
              />
              <Route path="coupons" element={<AccountCoupons />} />
              <Route
                path="reviews"
                element={
                  <AccountPlaceholder
                    title="My Reviews & Ratings"
                    description="Products you review will be listed here."
                    icon="fa-solid fa-star"
                  />
                }
              />
              <Route path="notifications" element={<AccountNotifications />} />
              <Route path="wishlist" element={<AccountWishlist />} />
              <Route
                path="plus"
                element={
                  <AccountPlaceholder
                    title="MultiCommerce Plus Zone"
                    description="Exclusive deals and early access for Plus members."
                    icon="fa-solid fa-crown"
                  />
                }
              />
              <Route
                path="rewards"
                element={
                  <AccountPlaceholder
                    title="Rewards"
                    description="Earn coins on orders and redeem them on checkout."
                    icon="fa-solid fa-coins"
                  />
                }
              />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
