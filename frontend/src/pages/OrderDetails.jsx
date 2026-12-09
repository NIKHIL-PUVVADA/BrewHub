
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getOrderDetails } from "../services/orderService";
import "../App.css";

function OrderDetails() {
  const { orderId } = useParams();
  const { token } = useAuth();

  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const data = await getOrderDetails(orderId, token);

        setOrder(data.order);
        setItems(data.items);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [orderId, token]);

  if (loading) return <p>Loading order details...</p>;

  if (error) {
    return (
      <div className="cart-page">
        <p className="error-message">{error}</p>
        <Link to="/orders">Back to Order History</Link>
      </div>
    );
  }

  if (!order) return <p>Order not found.</p>;

  return (
    <div className="cart-page">
      <nav className="navbar">
        <Link to="/" className="logo">
          Brew<span>Hub</span>
        </Link>

        <Link to="/orders" className="back-link">
          Order History
        </Link>
      </nav>

      <section className="cart-container">
        <div className="cart-heading">
          <p className="section-tag">ORDER DETAILS</p>
          <h1>{order.order_number}</h1>
          <p>Status: {order.order_status}</p>
        </div>

        <div className="checkout-items">
          <h2>{order.restaurant_name}</h2>

          {items.map((item) => (
            <div className="checkout-item" key={item.order_item_id}>
              <div>
                <h3>{item.product_name}</h3>
                <p>
                  ₹{Number(item.unit_price).toFixed(2)} × {item.quantity}
                </p>
              </div>

              <strong>
                ₹{Number(item.subtotal).toFixed(2)}
              </strong>
            </div>
          ))}

          <div className="summary-total">
            <span>Total Amount</span>
            <strong>
              ₹{Number(order.total_amount).toFixed(2)}
            </strong>
          </div>

          {/* Payment Information */}
          <div className="order-payment-details">
            <h2>Payment Information</h2>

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

            <p>
              <strong>Transaction Reference:</strong>{" "}
              {order.transaction_reference || "Not applicable"}
            </p>

            <p>
              <strong>Paid At:</strong>{" "}
              {order.paid_at
                ? new Date(order.paid_at).toLocaleString()
                : "Not paid yet"}
            </p>
          </div>

          <h3>Pickup Details</h3>

          <p>
            {order.pickup_time
              ? new Date(order.pickup_time).toLocaleString()
              : "Not scheduled"}
          </p>

          <p>Pickup Code: {order.pickup_code}</p>
        </div>

        <Link to="/" className="shop-btn">
          Continue Shopping
        </Link>
      </section>
    </div>
  );
}

export default OrderDetails;
