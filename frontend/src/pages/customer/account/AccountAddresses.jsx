import { useEffect, useState } from "react";
import usePagination from "../../../hooks/usePagination";
import Pagination from "../../../components/Pagination";

const STORAGE_KEY = "mc_addresses";

const emptyForm = {
  name: "",
  phone: "",
  pincode: "",
  locality: "",
  address: "",
  city: "",
  state: "",
  type: "Home",
};

const AccountAddresses = () => {
  const [addresses, setAddresses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    try {
      setAddresses(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"));
    } catch {
      setAddresses([]);
    }
  }, []);

  const { pageItems, page, setPage, totalPages, totalItems, from, to } = usePagination(addresses, {
    pageSize: 6,
  });

  function persist(next) {
    setAddresses(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function saveAddress(event) {
    event.preventDefault();
    const next = [
      ...addresses,
      { ...form, id: Date.now().toString() },
    ];
    persist(next);
    setForm(emptyForm);
    setShowForm(false);
  }

  function removeAddress(id) {
    persist(addresses.filter((item) => item.id !== id));
  }

  return (
    <div className="fk-panel">
      <div className="fk-panel-head">
        <h1>Manage Addresses</h1>
        <button type="button" className="fk-edit-btn" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Cancel" : "+ ADD A NEW ADDRESS"}
        </button>
      </div>

      {showForm ? (
        <form className="fk-form" onSubmit={saveAddress}>
          <div className="fk-form-row">
            <input
              required
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
            <input
              required
              placeholder="10-digit mobile number"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>
          <div className="fk-form-row">
            <input
              required
              placeholder="Pincode"
              value={form.pincode}
              onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
            />
            <input
              required
              placeholder="Locality"
              value={form.locality}
              onChange={(e) => setForm((p) => ({ ...p, locality: e.target.value }))}
            />
          </div>
          <textarea
            required
            placeholder="Address (Area and Street)"
            rows={3}
            value={form.address}
            onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
          />
          <div className="fk-form-row">
            <input
              required
              placeholder="City/District/Town"
              value={form.city}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            />
            <input
              required
              placeholder="State"
              value={form.state}
              onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
            />
          </div>
          <div className="fk-radio-row">
            {["Home", "Work"].map((type) => (
              <label key={type}>
                <input
                  type="radio"
                  name="type"
                  value={type}
                  checked={form.type === type}
                  onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                />
                {type}
              </label>
            ))}
          </div>
          <button type="submit" className="shop-btn shop-btn-primary">
            SAVE
          </button>
        </form>
      ) : null}

      <div className="fk-address-list">
        {addresses.length ? (
          <>
            {pageItems.map((item) => (
              <div className="fk-address-card" key={item.id}>
                <span className="fk-address-type">{item.type}</span>
                <h3>
                  {item.name} <span>{item.phone}</span>
                </h3>
                <p>
                  {item.address}, {item.locality}, {item.city}, {item.state} -{" "}
                  <strong>{item.pincode}</strong>
                </p>
                <button type="button" className="fk-edit-btn" onClick={() => removeAddress(item.id)}>
                  DELETE
                </button>
              </div>
            ))}
            <Pagination
              variant="shop"
              page={page}
              totalPages={totalPages}
              totalItems={totalItems}
              from={from}
              to={to}
              onPageChange={setPage}
            />
          </>
        ) : (
          <p className="shop-muted">No addresses saved yet. Add a delivery address.</p>
        )}
      </div>
    </div>
  );
};

export default AccountAddresses;
