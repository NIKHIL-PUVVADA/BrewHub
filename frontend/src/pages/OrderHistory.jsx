
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getMyOrders } from "../services/orderService";
import "../App.css";

function OrderHistory() {
  const { token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getMyOrders(token);
        setOrders(data.orders);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token]);

  return (
    <div className="cart-page">
      <nav className="navbar">
        <Link to="/" className="logo">
          Brew<span>Hub</span>
        </Link>

        <Link to="/" className="back-link">
          Home
        </Link>
      </nav>

      <section className="cart-container">
        <div className="cart-heading">
          <p className="section-tag">YOUR BREWHUB ORDERS</p>
          <h1>Order History</h1>
          <p>View your previous pickup orders.</p>
        </div>

        {loading && <p>Loading your orders...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && orders.length === 0 && (
          <div className="empty-cart">
            <h2>No orders yet</h2>
            <p>Your completed orders will appear here.</p>

            <Link to="/" className="shop-btn">
              Explore Restaurants
            </Link>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="order-history-list">
            {orders.map((order) => (
              <div className="cart-item" key={order.order_id}>
                <div className="cart-item-info">
                  <h3>{order.restaurant_name}</h3>

                  <p>Order: {order.order_number}</p>

                  <p>
                    Date:{" "}
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>

                  <p>
                    Pickup:{" "}
                    {order.pickup_time
                    ? new Date(order.pickup_time).toLocaleString()
                    : "Not scheduled"}
                  </p>

                  <p>
                    Status: {order.order_status}
                  </p>

                  <strong>
                    ₹{Number(order.total_amount).toFixed(2)}
                  </strong>

                  <p>
                      Pickup Code: {order.pickup_code}
                    </p>
                    <p>
                      <strong>Payment Method:</strong>{" "}
                      {order.payment_method || "Not recorded"}
                    </p>

                    <p>
                      <strong>Payment Status:</strong>{" "}
                      {order.payment_status || "Not available"}
                    </p>

                    <p>
                      <strong>Payment Amount:</strong>{" "}
                      ₹{Number(order.payment_amount || 0).toFixed(2)}
                    </p>

                  <Link
                    to={`/orders/${order.order_id}`}
                    className="shop-btn"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default OrderHistory;
