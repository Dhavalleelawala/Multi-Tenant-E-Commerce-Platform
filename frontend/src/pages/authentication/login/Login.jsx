import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import apiInstance from "../../../api/apiInstaince";
import { loginSuccess } from "../../../features/user/userSlice";
import AuthLayout from "../../../layouts/AuthLayout";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [submitting, setSubmitting] = useState(false);
  const [userData, setUserData] = useState({
    email: "",
    password: "",
  });

  function submitDetails(event) {
    setUserData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const response = await apiInstance.post("/auth/login", userData);
      if (response.status === 200) {
        dispatch(
          loginSuccess({
            accessToken: response.data.accessToken,
            user: response.data.user,
          })
        );

        const redirectTo = location.state?.from?.pathname;

        if (redirectTo?.startsWith("/customer")) {
          navigate(redirectTo);
        } else {
          navigate("/customer");
        }
      }
    } catch (err) {
      if (err.response?.data?.useAdminPortal) {
        alert(err.response.data.message);
        navigate("/admin/login");
        return;
      }
      if (err.response?.data?.useVendorPortal) {
        alert(err.response.data.message);
        navigate("/vendor/login");
        return;
      }
      if (err.response?.data?.requiresVerification) {
        alert(err.response.data.message);
        navigate(
          `/verify-email?email=${encodeURIComponent(
            err.response.data.email || userData.email
          )}`
        );
        return;
      }
      alert(err.response?.data?.message || "Invalid email or password!");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Login"
      subtitle="Get access to your Orders, Wishlist and Recommendations"
    >
      <h2>Welcome back</h2>
      <p className="fk-auth-lead">Enter your details to continue shopping</p>

      <form className="fk-auth-form" onSubmit={handleSubmit}>
        <div className="fk-auth-field">
          <label htmlFor="login-email">Email Address</label>
          <input
            id="login-email"
            type="email"
            name="email"
            value={userData.email}
            onChange={submitDetails}
            placeholder="Enter Email"
            required
            autoComplete="email"
          />
        </div>

        <div className="fk-auth-field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            name="password"
            value={userData.password}
            onChange={submitDetails}
            placeholder="Enter Password"
            required
            autoComplete="current-password"
          />
        </div>

        <div className="fk-auth-actions">
          <Link className="fk-auth-link" to="/forgot-password">
            Forgot Password?
          </Link>
        </div>

        <button className="fk-auth-btn" type="submit" disabled={submitting}>
          {submitting ? "Logging in..." : "Login"}
        </button>

        <p className="fk-auth-note">
          By continuing, you agree to MultiCommerce Terms of Use and Privacy Policy.
        </p>

        <div className="fk-auth-footer">
          New to MultiCommerce? <Link to="/register">Create an account</Link>
          <br />
          <Link to="/vendor/login">Seller login</Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default Login;
