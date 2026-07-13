import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { orderApi, productApi, storeApi } from "../../api/services";

const VendorOverview = () => {
  const user = useSelector((state) => state.user.user);
  const [stats, setStats] = useState({ products: 0, orders: 0, stock: 0, store: null });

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

        setStats({
          store,
          products: products.length,
          orders: Array.isArray(orders) ? orders.length : 0,
          stock: products.reduce((sum, item) => sum + (item.stock || 0), 0),
        });
      } catch (err) {
        console.error(err);
      }
    }

    if (user?.id) load();
  }, [user?.id]);

  return (
    <div>
      <h2 className="page-title">Vendor Overview</h2>
      <p className="page-subtitle">
        Manage your store, catalog, inventory and incoming orders.
      </p>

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
      </div>
    </div>
  );
};

export default VendorOverview;
