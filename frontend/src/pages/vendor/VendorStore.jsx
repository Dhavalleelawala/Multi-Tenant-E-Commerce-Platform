import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { storeApi } from "../../api/services";
import { notify } from "../../utils/notify";

const emptyForm = {
  storeName: "",
  email: "",
  description: "",
  phone: "",
  address: "",
};

const VendorStore = () => {
  const user = useSelector((state) => state.user.user);
  const [store, setStore] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    async function load() {
      try {
        const response = await storeApi.getByVendor(user.id);
        const data = response.data.data;
        setStore(data);
        setForm({
          storeName: data.storeName || "",
          email: data.email || "",
          description: data.description || "",
          phone: data.phone || "",
          address: data.address || "",
        });
      } catch {
        setStore(null);
        setForm({
          ...emptyForm,
          email: user?.email || "",
        });
      }
    }

    if (user?.id) load();
  }, [user]);

  function updateField(event) {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      if (store?._id) {
        const response = await storeApi.update(store._id, form);
        setStore(response.data.data);
        notify.success("Store updated successfully.");
      } else {
        const response = await storeApi.create({
          ...form,
          vendorId: user.id,
        });
        setStore(response.data.data);
        notify.success("Store created successfully.");
      }
    } catch (err) {
      notify.fromError(err, "Failed to save store.");
    }
  }

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">My Store</h2>
        <p className="page-subtitle">
          Create and update your vendor store profile.
        </p>
      </div>

      <div className="form-card">
        <h3>{store ? "Update Store" : "Create Store"}</h3>
        <form className="panel-form" onSubmit={handleSubmit}>
          <input
            name="storeName"
            placeholder="Store Name"
            value={form.storeName}
            onChange={updateField}
            required
          />
          <input
            name="email"
            type="email"
            placeholder="Store Email"
            value={form.email}
            onChange={updateField}
            required
          />
          <input
            name="phone"
            placeholder="Phone"
            value={form.phone}
            onChange={updateField}
            required
          />
          <input
            name="address"
            placeholder="Address"
            value={form.address}
            onChange={updateField}
            required
          />
          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={updateField}
            required
          />
          <button className="panel-btn" type="submit">
            {store ? "Save Changes" : "Create Store"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default VendorStore;
