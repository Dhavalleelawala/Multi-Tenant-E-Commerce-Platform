import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { storeApi } from "../../api/services";

const CustomerStores = () => {
  const [stores, setStores] = useState([]);

  useEffect(() => {
    storeApi
      .list()
      .then((res) => setStores(res.data.data || []))
      .catch(console.error);
  }, []);

  return (
    <div className="stack-gap">
      <div>
        <h2 className="page-title">Stores</h2>
        <p className="page-subtitle">Explore all vendor stores on the platform.</p>
      </div>

      <div className="card-grid">
        {stores.map((store) => (
          <div className="entity-card" key={store._id}>
            <h3>{store.storeName}</h3>
            <p>{store.description}</p>
            <p className="muted">{store.address}</p>
            <Link className="panel-btn" to={`/customer/stores/${store._id}`}>
              Open Store
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CustomerStores;
