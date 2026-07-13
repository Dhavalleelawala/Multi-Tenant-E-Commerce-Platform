import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import apiInstance from "../../../api/apiInstaince.js";
import AuthLayout from "../../../layouts/AuthLayout";

const Register = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [userDetails, setUserDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    role: "customer",
  });

  function updateUserDetails(event) {
    setUserDetails((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await apiInstance.post("/auth/register", {
        ...userDetails,
        role: "customer",
      });
      if (response.status === 200 || response.status === 201) {
        alert(response.data.message || "Registration successful!");
        navigate(
          `/verify-email?email=${encodeURIComponent(userDetails.email)}&portal=customer`
        );
        setUserDetails({
          firstName: "",
          lastName: "",
          email: "",
          password: "",
          phoneNumber: "",
          role: "customer",
        });
      }
    } catch (err) {
      const message = err.response?.data?.message || "Registration failed.";
      alert(message);
      if (err.response?.data?.useVendorPortal) {
        navigate("/vendor/register");
        return;
      }
      if (err.response?.status === 409) {
        navigate("/login");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Looks like you're new here!"
      subtitle="Sign up with your email to get started"
      wide
    >
      <h2>Create Account</h2>
      <p className="fk-auth-lead">Join MultiCommerce as a customer</p>

      <form className="fk-auth-form" onSubmit={handleSubmit}>
        <div className="fk-auth-row">
          <div className="fk-auth-field">
            <label htmlFor="reg-firstName">First Name</label>
            <input
              id="reg-firstName"
              type="text"
              name="firstName"
              placeholder="First Name"
              value={userDetails.firstName}
              onChange={updateUserDetails}
              required
            />
          </div>
          <div className="fk-auth-field">
            <label htmlFor="reg-lastName">Last Name</label>
            <input
              id="reg-lastName"
              type="text"
              name="lastName"
              placeholder="Last Name"
              value={userDetails.lastName}
              onChange={updateUserDetails}
              required
            />
          </div>
        </div>

        <div className="fk-auth-field">
          <label htmlFor="reg-email">Email Address</label>
          <input
            id="reg-email"
            type="email"
            name="email"
            placeholder="Enter Email"
            value={userDetails.email}
            onChange={updateUserDetails}
            required
            autoComplete="email"
          />
        </div>

        <div className="fk-auth-field">
          <label htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            type="password"
            name="password"
            placeholder="Enter Password"
            value={userDetails.password}
            onChange={updateUserDetails}
            required
            autoComplete="new-password"
          />
        </div>

        <div className="fk-auth-field">
          <label htmlFor="reg-phone">Phone Number</label>
          <input
            id="reg-phone"
            type="tel"
            name="phoneNumber"
            placeholder="Phone Number"
            value={userDetails.phoneNumber}
            onChange={updateUserDetails}
            required
          />
        </div>

        <label className="fk-auth-check">
          <input type="checkbox" required />
          <span>
            I agree to the{" "}
            <Link className="fk-auth-link" to="/customer/info/terms">
              Terms of Use
            </Link>{" "}
            &{" "}
            <Link className="fk-auth-link" to="/customer/info/privacy">
              Privacy Policy
            </Link>
          </span>
        </label>

        <button className="fk-auth-btn" type="submit" disabled={submitting}>
          {submitting ? "Creating..." : "CONTINUE"}
        </button>

        <p className="fk-auth-note">
          Want to sell?{" "}
          <Link className="fk-auth-link" to="/vendor/register">
            Register as a vendor
          </Link>
        </p>

        <div className="fk-auth-footer">
          Existing User? <Link to="/login">Log in</Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default Register;
