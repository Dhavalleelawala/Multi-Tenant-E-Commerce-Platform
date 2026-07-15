import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import usePagination from "../../../hooks/usePagination";
import Pagination from "../../../components/Pagination";
import { orderApi } from "../../../api/services";
import { notify } from "../../../utils/notify";

const AccountNotifications = () => {
  const user = useSelector((state) => state.user.user);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user?.id) return;
      setLoading(true);
      try {
        const res = await orderApi.byCustomer(user.id);
        const list = res.data?.data || res.data?.orders || [];
        if (!cancelled) setOrders(Array.isArray(list) ? list : []);
      } catch (err) {
        if (!cancelled) {
          setOrders([]);
          notify.fromError(err, "Could not load order updates.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const notes = useMemo(
    () =>
      [...orders]
        .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
        .slice(0, 20)
        .map((order) => ({
          id: order._id,
          title: `Order ${order.orderNumber}`,
          text: `Status: ${order.orderStatus} · Payment: ${order.paymentStatus}`,
          time: order.updatedAt || order.createdAt,
          to: "/customer/orders",
        })),
    [orders]
  );

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(notes, {
    pageSize: 8,
  });

  return (
    <div className="fk-panel">
      <div className="fk-panel-head">
        <h1>All Notifications</h1>
        <p className="muted" style={{ margin: 0 }}>
          Updates from your recent orders.
        </p>
      </div>
      {loading ? <p>Loading…</p> : null}
      {!loading && notes.length === 0 ? (
        <p>No order updates yet. Place an order to see status notifications here.</p>
      ) : null}
      <div className="fk-notify-list">
        {pageItems.map((note) => (
          <div className="fk-notify-item" key={note.id}>
            <div className="fk-notify-icon">
              <i className="fa-solid fa-bell" aria-hidden="true" />
            </div>
            <div>
              <h3>
                <Link to={note.to}>{note.title}</Link>
              </h3>
              <p>{note.text}</p>
              <span>
                {note.time
                  ? new Date(note.time).toLocaleString("en-IN")
                  : ""}
              </span>
            </div>
          </div>
        ))}
      </div>
      {notes.length > 0 ? (
        <Pagination
          variant="shop"
          page={page}
          totalPages={totalPages}
          totalItems={totalItems}
          from={from}
          to={to}
          onPageChange={setPage}
        />
      ) : null}
    </div>
  );
};

export default AccountNotifications;
