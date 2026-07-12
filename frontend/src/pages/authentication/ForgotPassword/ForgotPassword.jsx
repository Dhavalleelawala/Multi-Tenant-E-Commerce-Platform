import { useState } from "react";
import { FloatingLabel, Form, Button } from "react-bootstrap";
import { Link } from "react-router-dom";
import apiInstance from "../../../api/apiInstaince";
import "../login/Login.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      const response = await apiInstance.post("/auth/forgotPassword", { email });

      if (response.status === 200) {
        alert(response.data.message || "Password reset link sent to your email.");
        setEmail("");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Unable to send reset link.");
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
        <p>Reset your password and get back to managing your stores.</p>
      </div>

      <div className="login-card">
        <h2 className="login-title">Forgot Password?</h2>
        <p className="login-subtitle">
          Enter your email and we will send you a reset link.
        </p>

        <Form onSubmit={handleSubmit}>
          <FloatingLabel controlId="forgotEmail" label="Email Address" className="mb-3">
            <Form.Control
              type="email"
              name="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email"
              required
            />
          </FloatingLabel>

          <Button className="login-btn" type="submit">
            Send Reset Link
          </Button>

          <p className="register-text">
            Remember your password?
            <Link to="/login"> Login</Link>
          </p>
        </Form>
      </div>
    </div>
  );
};

export default ForgotPassword;
