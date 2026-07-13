import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { orderApi, productApi, storeApi } from "../../api/services";
import { OrdersBarChart, SalesAreaChart } from "../../components/charts/AnalyticsCharts";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const VendorOverview = () => {
  const user = useSelector((state) => state.user.user);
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

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Vendor Analytics</h2>
        <p className="page-subtitle">
          Manage your store, catalog, inventory and track revenue.
        </p>
      </div>

      <div className="card-grid">
        <div className="entity-card">
          <p className="muted">Store</p>
          <h3>{stats.store?.storeName || "Not created"}</h3>
          <Link className="panel-btn" to="/vendor/store">
            Manage Store
          </Link>
        </div>
        <div className="entity-card">
          <p className="muted">Products</p>
          <h3>{stats.products}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Orders</p>
          <h3>{stats.orders}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Stock Units</p>
          <h3>{stats.stock}</h3>
        </div>
        <div className="entity-card">
          <p className="muted">Paid Revenue</p>
          <h3>{formatCurrency(stats.revenue)}</h3>
        </div>
      </div>

      <section className="dashboard-panel">
        <h3>Revenue & Orders (7 Days)</h3>
        <SalesAreaChart data={daily} />
      </section>

      <section className="dashboard-panel">
        <h3>Orders by Status</h3>
        <OrdersBarChart data={statusBars} />
      </section>
    </div>
  );
};

export default VendorOverview;
