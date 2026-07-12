import { useState } from "react";
import "./Login.css";
import { FloatingLabel, Form, Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import apiInstance from "../../../api/apiInstaince";
import { loginSuccess } from "../../../features/user/userSlice";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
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
    try {
      const response = await apiInstance.post("/auth/login", userData);
      if (response.status === 200) {
        dispatch(
          loginSuccess({
            accessToken: response.data.accessToken,
            user: response.data.user,
          })
        );

        const role = response.data.user?.role;
        if (role === "superAdmin") {
          navigate("/admin/dashboard");
        } else if (role === "vendor") {
          navigate("/vendor");
        } else {
          navigate("/customer");
        }
      }
    } catch (err) {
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
    }
  }

  return (
    <div className="login-page">
      <div className="floating-icon cart">🛒</div>
      <div className="floating-icon box">📦</div>
      <div className="floating-icon truck">🚚</div>
      <div className="floating-icon payment">💳</div>
      <div className="floating-icon analytics">📈</div>

      <div className="hero-section">
        <h1>MultiCommerce</h1>
        <p>
          One platform to manage multiple stores, products, orders and
          customers.
        </p>

        <div className="feature-grid">
          <div className="feature-card">
            <span>🛒</span>
            <h5>Products</h5>
          </div>
          <div className="feature-card">
            <span>📦</span>
            <h5>Orders</h5>
          </div>
          <div className="feature-card">
            <span>🚚</span>
            <h5>Delivery</h5>
          </div>
          <div className="feature-card">
            <span>💳</span>
            <h5>Payments</h5>
          </div>
        </div>
      </div>

      <div className="login-card">
        <h2 className="login-title">Welcome Back</h2>
        <p className="login-subtitle">Login to continue to your account</p>

        <Form onSubmit={handleSubmit}>
          <FloatingLabel
            controlId="floatingInput"
            label="Email Address"
            className="mb-3"
          >
            <Form.Control
              type="email"
              name="email"
              value={userData.email}
              onChange={submitDetails}
              placeholder="Email"
              required
            />
          </FloatingLabel>

          <FloatingLabel
            controlId="floatingPassword"
            label="Password"
            className="mb-3"
          >
            <Form.Control
              type="password"
              name="password"
              value={userData.password}
              onChange={submitDetails}
              placeholder="Password"
              required
            />
          </FloatingLabel>

          <div className="forgot-password">
            <Link to="/forgot-password">Forgot Password?</Link>
          </div>

          <Button className="login-btn" type="submit">
            Login
          </Button>

          <p className="register-text">
            Don&apos;t have an account?
            <Link to="/register"> Register</Link>
          </p>
        </Form>
      </div>
    </div>
  );
};

export default Login;
