import { useState } from "react";
import { Form, Button, Col, Row } from 'react-bootstrap';
import { Link, useNavigate } from "react-router-dom";
import apiInstance from "../../../api/apiInstaince.js";
import "../login/Login.css";
import "./Register.css";
const Register = () => {
  const navigate = useNavigate();
  const [userDetails, setUserDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    role: ""
  });

  function updateUserDetails(event) {
    setUserDetails((prev) => (
      {
        ...prev, [event.target.name]: event.target.value
      }
    ));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      let response = await apiInstance.post("/auth/register", userDetails);
      if (response.status === 200 || response.status === 201) {
        if (response.data.accessToken) {
          localStorage.setItem("token", response.data.accessToken);
        }
        alert(response.data.message || "Registration successful!");
        navigate(`/verify-email?email=${encodeURIComponent(userDetails.email)}`);
        setUserDetails({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          phoneNumber: "",
          role: ""
        })
      }
    } catch (err) {
      alert(err.response?.data?.message || "Invalid email or password!");
    }
  }


  return (
    <div className="login-page">

      {/* Floating Icons */}
      <div className="floating-icon cart">🛒</div>
      <div className="floating-icon box">📦</div>
      <div className="floating-icon truck">🚚</div>
      <div className="floating-icon payment">💳</div>
      <div className="floating-icon analytics">📈</div>

      {/* Left Hero */}
      <div className="hero-section">

        <h1>Join MultiCommerce</h1>

        <p>
          Create your account and start managing stores,
          products, orders and customers from one powerful platform.
        </p>

        <div className="feature-grid">

          <div className="feature-card">
            <span>🏪</span>
            <h5>Multiple Stores</h5>
          </div>

          <div className="feature-card">
            <span>📦</span>
            <h5>Order Tracking</h5>
          </div>

          <div className="feature-card">
            <span>📊</span>
            <h5>Analytics</h5>
          </div>

          <div className="feature-card">
            <span>💳</span>
            <h5>Secure Payments</h5>
          </div>

        </div>

      </div>

      {/* Register Card */}

      <div className="login-card register-card">

        <h2 className="login-title">
          Create Account 🚀
        </h2>

        <p className="login-subtitle">
          Register to get started
        </p>

        <Form onSubmit={handleSubmit}>

          <Row className="mb-3">

            <Col>

              <Form.Control
                type="text"
                name="firstName"
                placeholder="First Name"
                value={userDetails.firstName}
                onChange={updateUserDetails}
                required
              />

            </Col>

            <Col>

              <Form.Control
                type="text"
                name="lastName"
                placeholder="Last Name"
                value={userDetails.lastName}
                onChange={updateUserDetails}
                required
              />

            </Col>

          </Row>

          <Form.Group className="mb-3">

            <Form.Control
              type="email"
              name="email"
              placeholder="Email Address"
              value={userDetails.email}
              onChange={updateUserDetails}
              required
            />

          </Form.Group>

          <Form.Group className="mb-3">

            <Form.Control
              type="password"
              name="password"
              placeholder="Password"
              value={userDetails.password}
              onChange={updateUserDetails}
              required
            />

          </Form.Group>

          <Row className="mb-3">

            <Col>

              <Form.Control
                type="tel"
                name="phoneNumber"
                placeholder="Phone Number"
                value={userDetails.phoneNumber}
                onChange={updateUserDetails}
                required
              />

            </Col>

            <Col>

              <Form.Select
                name="role"
                value={userDetails.role}
                onChange={updateUserDetails}
                required
              >
                <option value="">Role</option>
                <option value="superAdmin">SuperAdmin</option>
                <option value="vendor">Vendor</option>
                <option value="customer">Customer</option>
              </Form.Select>

            </Col>

          </Row>

          <Form.Check
            className="mb-3"
            required
            label="I agree to Terms & Conditions"
          />

          <Button className="login-btn" type="submit">
            Create Account
          </Button>

          <p className="register-text">

            Already have an account?

            <Link to="/login">
              Login
            </Link>

          </p>

        </Form>

      </div>

    </div>
  );
};

export default Register;
