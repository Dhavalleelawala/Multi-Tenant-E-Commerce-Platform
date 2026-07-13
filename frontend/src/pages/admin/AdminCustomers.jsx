import { useEffect, useMemo, useState } from "react";
import { userApi } from "../../api/services";
import Pagination from "../../components/Pagination";
import usePagination from "../../hooks/usePagination";
import "../../layouts/PanelLayout.css";
import { notify } from "../../utils/notify";

const AdminCustomers = () => {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("customer");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const response = await userApi.list({});
      setUsers(response.data?.data || []);
    } catch (err) {
      notify.fromError(err, "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load().catch(console.error);
  }, []);

  const filtered = useMemo(() => {
    if (roleFilter === "all") return users;
    if (roleFilter === "vendor") return users.filter((u) => u.role === "vendor");
    if (roleFilter === "customer") return users.filter((u) => u.role === "customer");
    return users.filter((u) => u.role === roleFilter);
  }, [users, roleFilter]);

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(filtered, {
    pageSize: 10,
    resetKey: roleFilter,
  });

  async function handleToggle(user) {
    const nextStatus = user.isActive === false;
    try {
      await userApi.toggleStatus(user._id, nextStatus);
      notify.success(`${user.email} ${nextStatus ? "activated" : "deactivated"}.`);
      await load();
    } catch (err) {
      notify.fromError(err, "Failed to update user.");
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Customers & Vendors</h2>
        <p className="page-subtitle">Browse customer and vendor accounts on the platform.</p>
      </div>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Customers</p>
          <h3>{users.filter((u) => u.role === "customer").length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Vendors</p>
          <h3>{users.filter((u) => u.role === "vendor").length}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Admins</p>
          <h3>{users.filter((u) => u.role === "superAdmin").length}</h3>
        </div>
      </div>

      <div className="search-bar">
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="customer">Customers</option>
          <option value="vendor">Vendors</option>
          <option value="all">All roles</option>
          <option value="superAdmin">Admins</option>
        </select>
        <button type="button" className="panel-btn secondary" onClick={load}>
          Refresh
        </button>
      </div>
      {loading ? <p className="muted">Loading...</p> : null}

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Verified</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pageItems.map((user) => {
              const isActive = user.isActive !== false;
              return (
                <tr key={user._id}>
                  <td>
                    {user.firstName} {user.lastName}
                  </td>
                  <td>{user.email}</td>
                  <td>{user.phoneNumber || "—"}</td>
                  <td>
                    <span className="status-chip">{user.role}</span>
                  </td>
                  <td>{user.isEmailVerified ? "Yes" : "No"}</td>
                  <td>
                    <span className="status-chip">{isActive ? "Active" : "Deactivated"}</span>
                  </td>
                  <td className="row-actions">
                    {user.role !== "superAdmin" ? (
                      <button
                        type="button"
                        className={isActive ? "panel-btn danger" : "panel-btn"}
                        onClick={() => handleToggle(user)}
                      >
                        {isActive ? "Deactivate" : "Activate"}
                      </button>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!loading && filtered.length === 0 ? <p className="muted">No accounts found.</p> : null}
        <Pagination
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          from={from}
          to={to}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};

export default AdminCustomers;
