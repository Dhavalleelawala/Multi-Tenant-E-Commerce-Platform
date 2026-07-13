import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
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
import AdminPlaceholder from "./pages/admin/AdminPlaceholder";
import Home from "./pages/Home";
import VendorOverview from "./pages/vendor/VendorOverview";
import VendorStore from "./pages/vendor/VendorStore";
import VendorProducts from "./pages/vendor/VendorProducts";
import VendorOrders from "./pages/vendor/VendorOrders";
import VendorInventory from "./pages/vendor/VendorInventory";
import CustomerHome from "./pages/customer/CustomerHome";
import CustomerStores from "./pages/customer/CustomerStores";
import CustomerStoreDetail from "./pages/customer/CustomerStoreDetail";
import CustomerProducts from "./pages/customer/CustomerProducts";
import CustomerProductDetail from "./pages/customer/CustomerProductDetail";
import CustomerCart from "./pages/customer/CustomerCart";
import CustomerOrders from "./pages/customer/CustomerOrders";
import ProfilePage from "./pages/shared/ProfilePage";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/resetPassword/:token" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />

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
          <Route
            path="users"
            element={
              <AdminPlaceholder
                title="Users"
                description="Manage platform users, roles, and account status."
              />
            }
          />
          <Route
            path="stores"
            element={
              <AdminPlaceholder
                title="Stores"
                description="Review and manage all vendor stores on the platform."
              />
            }
          />
          <Route
            path="products"
            element={
              <AdminPlaceholder
                title="Products"
                description="Browse catalog items, categories, and product status."
              />
            }
          />
          <Route
            path="orders"
            element={
              <AdminPlaceholder
                title="Orders"
                description="Track order lifecycle from pending to delivered."
              />
            }
          />
          <Route
            path="inventory"
            element={
              <AdminPlaceholder
                title="Inventory"
                description="Monitor stock levels and low-inventory products."
              />
            }
          />
          <Route
            path="sales"
            element={
              <AdminPlaceholder
                title="Sales"
                description="View paid sales performance across stores."
              />
            }
          />
          <Route
            path="customers"
            element={
              <AdminPlaceholder
                title="Customers"
                description="Inspect customer accounts and purchase activity."
              />
            }
          />
          <Route
            path="payments"
            element={
              <AdminPlaceholder
                title="Payments"
                description="Review payment status, refunds, and settlements."
              />
            }
          />
          <Route
            path="reports"
            element={
              <AdminPlaceholder
                title="Reports"
                description="Generate commerce reports for ops and finance."
              />
            }
          />
          <Route
            path="settings"
            element={
              <AdminPlaceholder
                title="Settings"
                description="Configure platform preferences and admin options."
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
          <Route path="products" element={<VendorProducts />} />
          <Route path="orders" element={<VendorOrders />} />
          <Route path="inventory" element={<VendorInventory />} />
          <Route path="profile" element={<ProfilePage roleLabel="Vendor" />} />
        </Route>

        <Route
          path="/customer"
          element={
            <ProtectedRoute roles={["customer"]}>
              <CustomerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<CustomerHome />} />
          <Route path="stores" element={<CustomerStores />} />
          <Route path="stores/:id" element={<CustomerStoreDetail />} />
          <Route path="products" element={<CustomerProducts />} />
          <Route path="products/:id" element={<CustomerProductDetail />} />
          <Route path="cart" element={<CustomerCart />} />
          <Route path="orders" element={<CustomerOrders />} />
          <Route path="profile" element={<ProfilePage roleLabel="Customer" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
