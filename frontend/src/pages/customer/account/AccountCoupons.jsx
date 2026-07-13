import usePagination from "../../../hooks/usePagination";
import Pagination from "../../../components/Pagination";

const AccountCoupons = () => {
  const coupons = [
    { code: "SAVE100", text: "Get ₹100 off on orders above ₹999", valid: "Valid till month end" },
    { code: "FREESHIP", text: "Free delivery on your next order", valid: "Valid for 7 days" },
    { code: "WELCOME50", text: "Flat 50% off up to ₹200 on fashion", valid: "New users" },
  ];

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(coupons, {
    pageSize: 8,
  });

  return (
    <div className="fk-panel">
      <div className="fk-panel-head">
        <h1>My Coupons</h1>
      </div>
      <div className="fk-coupon-list">
        {pageItems.map((coupon) => (
          <div className="fk-coupon-card" key={coupon.code}>
            <div className="fk-coupon-code">{coupon.code}</div>
            <div>
              <h3>{coupon.text}</h3>
              <p>{coupon.valid}</p>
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

export default AccountCoupons;
