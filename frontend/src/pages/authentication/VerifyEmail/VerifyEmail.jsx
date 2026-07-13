import { useState } from "react";
import { FloatingLabel, Form, Button } from "react-bootstrap";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import apiInstance from "../../../api/apiInstaince";
import "../login/Login.css";

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: searchParams.get("email") || "",
    otp: "",
  });

  function updateField(event) {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      const response = await apiInstance.post("/auth/verify-email", formData);

      if (response.status === 200) {
        alert(response.data.message || "Email verified successfully.");
        navigate("/login");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Invalid or expired OTP.");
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
        <p>Verify your email to activate your account.</p>
      </div>

      <div className="login-card">
        <h2 className="login-title">Verify Email</h2>
        <p className="login-subtitle">Enter the OTP sent to your email.</p>

        <Form onSubmit={handleSubmit}>
          <FloatingLabel controlId="verifyEmail" label="Email Address" className="mb-3">
            <Form.Control
              type="email"
              name="email"
              value={formData.email}
              onChange={updateField}
              placeholder="Email"
              required
            />
          </FloatingLabel>

          <FloatingLabel controlId="verifyOtp" label="OTP" className="mb-3">
            <Form.Control
              type="text"
              name="otp"
              value={formData.otp}
              onChange={updateField}
              placeholder="6-digit OTP"
              required
            />
          </FloatingLabel>

          <Button className="login-btn" type="submit">
            Verify Email
          </Button>

          <p className="register-text">
            Already verified?
            <Link to="/login"> Login</Link>
          </p>
        </Form>
      </div>
    </div>
  );
};

export default VerifyEmail;
