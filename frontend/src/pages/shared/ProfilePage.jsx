import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { userApi } from "../../api/services";
import { setUser } from "../../features/user/userSlice";
import apiInstance from "../../api/apiInstaince";

const ProfilePage = ({ roleLabel }) => {
  const dispatch = useDispatch();
  const authUser = useSelector((state) => state.user.user);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    email: "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      const response = await userApi.getById(authUser.id);
      const user = response.data.user || response.data.data || response.data;
      setForm({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        phoneNumber: user.phoneNumber || "",
        email: user.email || "",
      });
    }

    if (authUser?.id) load().catch(console.error);
  }, [authUser?.id]);

  function updateField(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    try {
      const response = await userApi.update(authUser.id, {
        firstName: form.firstName,
        lastName: form.lastName,
        phoneNumber: form.phoneNumber,
      });
      const updated = response.data.user || response.data.data || response.data;
      dispatch(
        setUser({
          ...authUser,
          firstName: updated.firstName,
          lastName: updated.lastName,
        })
      );
      setMessage("Profile updated.");
    } catch (err) {
      setMessage(err.response?.data?.message || "Profile update failed.");
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    try {
      await apiInstance.patch("/auth/changePassword", passwordForm);
      setPasswordForm({ currentPassword: "", newPassword: "" });
      setMessage("Password changed. Please login again if session ended.");
    } catch (err) {
      setMessage(err.response?.data?.message || "Password change failed.");
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">{roleLabel} Profile</h2>
        <p className="page-subtitle">Update your account details and password.</p>
      </div>

      <div className="form-card">
        <h3>Account Details</h3>
        <form className="panel-form" onSubmit={saveProfile}>
          <input name="firstName" value={form.firstName} onChange={updateField} placeholder="First name" required />
          <input name="lastName" value={form.lastName} onChange={updateField} placeholder="Last name" required />
          <input name="email" value={form.email} disabled />
          <input name="phoneNumber" value={form.phoneNumber} onChange={updateField} placeholder="Phone number" />
          <button className="panel-btn" type="submit">
            Save Profile
          </button>
        </form>
      </div>

      <div className="form-card">
        <h3>Change Password</h3>
        <form className="panel-form" onSubmit={changePassword}>
          <input
            type="password"
            name="currentPassword"
            value={passwordForm.currentPassword}
            onChange={(e) =>
              setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
            }
            placeholder="Current password"
            required
          />
          <input
            type="password"
            name="newPassword"
            value={passwordForm.newPassword}
            onChange={(e) =>
              setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
            }
            placeholder="New password"
            minLength={6}
            required
          />
          <button className="panel-btn" type="submit">
            Update Password
          </button>
        </form>
      </div>

      {message ? <p className="muted">{message}</p> : null}
    </div>
  );
};

export default ProfilePage;
