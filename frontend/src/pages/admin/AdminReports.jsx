import { useEffect, useState } from "react";
import apiInstance from "../../api/apiInstaince";
import { orderApi, productApi, storeApi, userApi } from "../../api/services";
import "../../layouts/PanelLayout.css";
import { notify } from "../../utils/notify";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const AdminReports = () => {
  const [stats, setStats] = useState(null);
  const [dailyReport, setDailyReport] = useState([]);
  const [summary, setSummary] = useState({ vendors: 0, customers: 0, lowStock: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [dashRes, usersRes, productsRes, storesRes, ordersRes] = await Promise.all([
          apiInstance.get("/dashboard/stats"),
          userApi.list({}),
          productApi.list({}),
          storeApi.list(),
          orderApi.listAll(),
        ]);
        if (!active) return;

        const users = usersRes.data?.data || [];
        const products = productsRes.data || [];
        setStats(dashRes.data.stats);
        setDailyReport(dashRes.data.dailyReport || []);
        setSummary({
          vendors: users.filter((u) => u.role === "vendor").length,
          customers: users.filter((u) => u.role === "customer").length,
          lowStock: products.filter((p) => Number(p.stock) <= 10).length,
          stores: storesRes.data?.data?.length || 0,
          orders: ordersRes.data?.data?.length || 0,
        });
      } catch (err) {
        if (!active) return;
        notify.fromError(err, "Failed to load reports.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <p className="muted">Loading reports...</p>;

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Reports</h2>
        <p className="page-subtitle">Operations snapshot for users, vendors, stock, and sales.</p>
      </div>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Vendors</p>
          <h3>{summary.vendors}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Customers</p>
          <h3>{summary.customers}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Stores</p>
          <h3>{summary.stores}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Low Stock SKUs</p>
          <h3>{summary.lowStock}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Total Sales</p>
          <h3>{formatCurrency(stats?.sales)}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Today Sales</p>
          <h3>{formatCurrency(stats?.todaySales)}</h3>
        </div>
      </div>

      <div className="table-card">
        <h3>7-Day Daily Report</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Orders</th>
              <th>Sales</th>
            </tr>
          </thead>
          <tbody>
            {dailyReport.map((day) => (
              <tr key={day.date}>
                <td>{day.date}</td>
                <td>{day.orders}</td>
                <td>{formatCurrency(day.sales)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminReports;
