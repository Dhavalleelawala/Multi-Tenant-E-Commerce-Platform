import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { orderApi, productApi, storeApi } from "../../api/services";
import {
  OrdersBarChart,
  SalesAreaChart,
} from "../../components/charts/AnalyticsCharts";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const QUICK_LINKS = [
  {
    to: "/vendor/products",
    icon: "fa-solid fa-plus",
    title: "Add product",
    blurb: "Create or edit catalog items",
  },
  {
    to: "/vendor/product-table",
    icon: "fa-solid fa-table",
    title: "All products",
    blurb: "Bulk mark or delete in a table",
  },
  {
    to: "/vendor/orders",
    icon: "fa-solid fa-box",
    title: "Orders",
    blurb: "Fulfill and track customer orders",
  },
  {
    to: "/vendor/inventory",
    icon: "fa-solid fa-clipboard-list",
    title: "Inventory",
    blurb: "Keep stock levels accurate",
  },
  {
    to: "/vendor/payments",
    icon: "fa-solid fa-credit-card",
    title: "Payments",
    blurb: "Review settlements and payouts",
  },
  {
    to: "/vendor/settings",
    icon: "fa-solid fa-sliders",
    title: "Settings",
    blurb: "Theme and workspace preferences",
  },
];

const VendorOverview = () => {
  const user = useSelector((state) => state.user.user);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    stock: 0,
    revenue: 0,
    store: null,
    ordersList: [],
  });

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [storeRes, productsRes] = await Promise.all([
          storeApi.getByVendor(user.id).catch(() => null),
          productApi.vendorList(),
        ]);

        const store = storeRes?.data?.data || null;
        const products = productsRes.data || [];
        let orders = [];

        if (store?._id) {
          const ordersRes = await orderApi.byStore(store._id);
          orders = ordersRes.data?.data || ordersRes.data || [];
        }

        const paid = orders.filter((o) => o.paymentStatus === "Paid");

        setStats({
          store,
          products: products.length,
          orders: Array.isArray(orders) ? orders.length : 0,
          stock: products.reduce((sum, item) => sum + (item.stock || 0), 0),
          revenue: paid.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
          ordersList: Array.isArray(orders) ? orders : [],
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    if (user?.id) load();
  }, [user?.id]);

  const daily = useMemo(() => {
    const map = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      map[key] = { date: key, orders: 0, sales: 0 };
    }
    for (const order of stats.ordersList) {
      const key = order.createdAt
        ? new Date(order.createdAt).toISOString().slice(0, 10)
        : null;
      if (!key || !map[key]) continue;
      map[key].orders += 1;
      if (order.paymentStatus === "Paid") {
        map[key].sales += order.totalAmount || 0;
      }
    }
    return Object.values(map);
  }, [stats.ordersList]);

  const statusBars = useMemo(() => {
    const counts = {};
    for (const order of stats.ordersList) {
      const status = order.orderStatus || "Pending";
      counts[status] = (counts[status] || 0) + 1;
    }
    return Object.entries(counts).map(([label, count]) => ({ label, count }));
  }, [stats.ordersList]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  return (
    <div className="stack-gap">
      <section className="vendor-hero">
        <div className="vendor-hero-row">
          <div className="vendor-hero-copy">
            <p className="muted" style={{ marginBottom: 4 }}>
              {greeting}
              {user?.firstName ? `, ${user.firstName}` : ""}
            </p>
            <h2 className="page-title">Vendor dashboard</h2>
            <p className="page-subtitle">
              {stats.store?.storeName
                ? `Running ${stats.store.storeName} — track catalog, orders, and revenue in one place.`
                : "Set up your store, then manage catalog, inventory, and sales from here."}
            </p>
          </div>
          <div className="vendor-hero-actions">
            <Link className="panel-btn" to="/vendor/products">
              <i className="fa-solid fa-plus" aria-hidden="true" /> New product
            </Link>
            <Link className="panel-btn secondary" to="/vendor/orders">
              View orders
            </Link>
          </div>
        </div>
      </section>

      <div className="vendor-stat-grid">
        <div className="vendor-stat">
          <div className="vendor-stat-icon">
            <i className="fa-solid fa-shop" aria-hidden="true" />
          </div>
          <p className="muted">Store</p>
          <strong>{stats.store?.storeName || "Not created"}</strong>
          <Link to="/vendor/store" className="vendor-stat-link">
            Manage store →
          </Link>
        </div>
        <div className="vendor-stat">
          <div className="vendor-stat-icon">
            <i className="fa-solid fa-boxes-stacked" aria-hidden="true" />
          </div>
          <p className="muted">Products</p>
          <strong>{loading ? "…" : stats.products}</strong>
        </div>
        <div className="vendor-stat">
          <div className="vendor-stat-icon">
            <i className="fa-solid fa-bag-shopping" aria-hidden="true" />
          </div>
          <p className="muted">Orders</p>
          <strong>{loading ? "…" : stats.orders}</strong>
        </div>
        <div className="vendor-stat">
          <div className="vendor-stat-icon">
            <i className="fa-solid fa-warehouse" aria-hidden="true" />
          </div>
          <p className="muted">Stock units</p>
          <strong>{loading ? "…" : stats.stock}</strong>
        </div>
        <div className="vendor-stat">
          <div className="vendor-stat-icon">
            <i className="fa-solid fa-indian-rupee-sign" aria-hidden="true" />
          </div>
          <p className="muted">Paid revenue</p>
          <strong>{loading ? "…" : formatCurrency(stats.revenue)}</strong>
        </div>
      </div>

      <section>
        <h3 className="vendor-section-title">Quick actions</h3>
        <div className="vendor-quick-grid">
          {QUICK_LINKS.map((item) => (
            <Link key={item.to} className="vendor-quick-link" to={item.to}>
              <i className={item.icon} aria-hidden="true" />
              <div>
                <strong>{item.title}</strong>
                <span>{item.blurb}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <div className="vendor-charts">
        <section className="dashboard-panel">
          <h3>Revenue & orders (7 days)</h3>
          <SalesAreaChart data={daily} />
        </section>
        <section className="dashboard-panel">
          <h3>Orders by status</h3>
          <OrdersBarChart data={statusBars} />
        </section>
      </div>
    </div>
  );
};

export default VendorOverview;
