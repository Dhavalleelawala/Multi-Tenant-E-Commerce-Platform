import usePagination from "../../../hooks/usePagination";
import Pagination from "../../../components/Pagination";

const AccountNotifications = () => {
  const notes = [
    {
      id: 1,
      title: "Order updates",
      text: "Get notified when your order is confirmed, shipped or delivered.",
      time: "Just now",
    },
    {
      id: 2,
      title: "Price drop alerts",
      text: "We will alert you when wishlist items go on sale.",
      time: "Today",
    },
    {
      id: 3,
      title: "Offers for you",
      text: "Bank offers, coupons and festival deals will appear here.",
      time: "This week",
    },
  ];

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(notes, {
    pageSize: 8,
  });

  return (
    <div className="fk-panel">
      <div className="fk-panel-head">
        <h1>All Notifications</h1>
      </div>
      <div className="fk-notify-list">
        {pageItems.map((note) => (
          <div className="fk-notify-item" key={note.id}>
            <div className="fk-notify-icon">
              <i className="fa-solid fa-bell" aria-hidden="true" />
            </div>
            <div>
              <h3>{note.title}</h3>
              <p>{note.text}</p>
              <span>{note.time}</span>
            </div>
          </div>
        ))}
      </div>
      <Pagination
        variant="shop"
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        from={from}
        to={to}
        onPageChange={setPage}
      />
    </div>
  );
};

export default AccountNotifications;
