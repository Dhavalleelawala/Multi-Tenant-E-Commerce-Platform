import { useState } from "react";
import { FloatingLabel, Form, Button } from "react-bootstrap";
import { Link, useParams, useNavigate } from "react-router-dom";
import apiInstance from "../../../api/apiInstaince";
import "../login/Login.css";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    try {
      const response = await apiInstance.patch(`/auth/resetPassword/${token}`, {
        password,
      });

      if (response.status === 200) {
        alert(response.data.message || "Password reset successful.");
        navigate("/login");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Invalid or expired reset link.");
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
        <p>Create a new password for your account.</p>
      </div>

      <div className="login-card">
        <h2 className="login-title">Reset Password</h2>
        <p className="login-subtitle">Enter your new password below.</p>

        <Form onSubmit={handleSubmit}>
          <FloatingLabel controlId="newPassword" label="New Password" className="mb-3">
            <Form.Control
              type="password"
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="New Password"
              minLength={6}
              required
            />
          </FloatingLabel>

          <FloatingLabel controlId="confirmPassword" label="Confirm Password" className="mb-3">
            <Form.Control
              type="password"
              name="confirmPassword"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Confirm Password"
              minLength={6}
              required
            />
          </FloatingLabel>

          <Button className="login-btn" type="submit">
            Reset Password
          </Button>

          <p className="register-text">
            Back to
            <Link to="/login"> Login</Link>
          </p>
        </Form>
      </div>
    </div>
  );
};

export default ResetPassword;
