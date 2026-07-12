import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/user/userSlice";
import "./authentication/login/Login.css";

const roleHome = {
  superAdmin: "/admin/dashboard",
  vendor: "/vendor",
  customer: "/customer",
};

const Home = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.user);
  const dashboardPath = roleHome[user?.role] || "/login";

  return (
    <div className="login-page" style={{ justifyContent: "center" }}>
      <div className="login-card" style={{ textAlign: "center" }}>
        <h2 className="login-title">MultiCommerce</h2>
        {isAuthenticated ? (
          <>
            <p className="login-subtitle">
              Welcome, {user?.firstName || user?.email}. Continue to your {user?.role} panel.
            </p>
            <p>
              <Link to={dashboardPath}>Open Dashboard</Link>
            </p>
            <button
              type="button"
              className="login-btn"
              onClick={() => dispatch(logout())}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <p className="login-subtitle">Please login or create an account.</p>
            <p className="register-text">
              <Link to="/login">Login</Link> · <Link to="/register">Register</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
