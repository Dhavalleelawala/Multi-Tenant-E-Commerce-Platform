import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/user/userSlice";
import AuthLayout from "../layouts/AuthLayout";

const roleHome = {
  superAdmin: "/admin/dashboard",
  vendor: "/vendor",
  customer: "/customer",
};

const Home = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.user);
  const dashboardPath = roleHome[user?.role] || "/customer";

  return (
    <AuthLayout
      title="MultiCommerce"
      subtitle="Shop products, manage stores, and track orders in one place"
    >
      <h2>{isAuthenticated ? `Hi, ${user?.firstName || user?.email}` : "Welcome"}</h2>
      <p className="fk-auth-lead">
        {isAuthenticated
          ? `Continue to your ${user?.role} panel or browse the shop.`
          : "Browse products freely. Login when you are ready to buy."}
      </p>

      <div className="fk-auth-form">
        {isAuthenticated ? (
          <>
            <Link className="fk-auth-btn" to={dashboardPath} style={{ textAlign: "center", textDecoration: "none" }}>
              Open Dashboard
            </Link>
            <Link
              className="fk-auth-btn fk-auth-btn-secondary"
              to="/customer"
              style={{ textAlign: "center", textDecoration: "none" }}
            >
              Browse Shop
            </Link>
            <button type="button" className="fk-auth-btn fk-auth-btn-secondary" onClick={() => dispatch(logout())}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link className="fk-auth-btn" to="/customer" style={{ textAlign: "center", textDecoration: "none" }}>
              Browse Shop
            </Link>
            <Link
              className="fk-auth-btn fk-auth-btn-secondary"
              to="/login"
              style={{ textAlign: "center", textDecoration: "none" }}
            >
              Login
            </Link>
            <div className="fk-auth-footer">
              New here? <Link to="/register">Create an account</Link>
            </div>
          </>
        )}
      </div>
    </AuthLayout>
  );
};

export default Home;
