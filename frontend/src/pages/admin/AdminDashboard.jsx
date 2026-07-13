import { useEffect, useState } from "react";
import apiInstance from "../../api/apiInstaince";
import { SalesAreaChart } from "../../components/charts/AnalyticsCharts";
import { notify } from "../../utils/notify";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [dailyReport, setDailyReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const response = await apiInstance.get("/dashboard/stats");
        if (!active) return;
        setStats(response.data.stats);
        setDailyReport(response.data.dailyReport || []);
      } catch (err) {
        if (!active) return;
        setError(true);
        notify.fromError(err, "Failed to load dashboard");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className="dashboard-loading">Loading dashboard...</p>;
  }

  if (error || !stats) {
    return <p className="dashboard-error">Unable to load dashboard. Please try again.</p>;
  }

  const cards = [
    { label: "Users", value: stats.users },
    { label: "Orders", value: stats.orders },
    { label: "Stock", value: stats.stock },
    { label: "Sales", value: formatCurrency(stats.sales) },
    { label: "Stores", value: stats.stores },
    { label: "Products", value: stats.products },
    { label: "Today Orders", value: stats.todayOrders },
    { label: "Today Sales", value: formatCurrency(stats.todaySales) },
  ];

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Platform Analytics</h2>
        <p className="page-subtitle">Revenue, orders, inventory and 7-day trends.</p>
      </div>

      <div className="dashboard-grid">
        {cards.map((card) => (
          <div className="stat-card" key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </div>
        ))}
      </div>

      <section className="dashboard-panel">
        <h3>Sales & Orders (Last 7 Days)</h3>
        <SalesAreaChart data={dailyReport} />
      </section>

      <section className="dashboard-panel">
        <h3>Daily Report Table</h3>
        <table className="daily-table">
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
      </section>
    </div>
  );
};

export default AdminDashboard;
