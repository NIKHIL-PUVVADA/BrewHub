
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  getMyRestaurants,
  getOwnerOrders,
  getOwnerOrderDetails,
  updateOwnerOrderStatus,
} from "../services/ownerService";

import "../App.css";

function OwnerOrders() {
  const { token } = useAuth();

  const [restaurants, setRestaurants] = useState([]);
  const [restaurantId, setRestaurantId] = useState("");

  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);

  const [filterStatus, setFilterStatus] = useState("all");

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const statuses = [
    "placed",
    "confirmed",
    "preparing",
    "ready",
    "completed",
    "cancelled",
  ];

  const fetchOrders = async () => {
    if (!restaurantId || !token) return;

    try {
      setLoading(true);
      setError("");

      const data = await getOwnerOrders(restaurantId, token);
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load assigned restaurants
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const data = await getMyRestaurants(token);
        setRestaurants(data.restaurants || []);

        if (data.restaurants?.length > 0) {
          setRestaurantId(
            String(data.restaurants[0].restaurant_id)
          );
        }
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    if (token) fetchRestaurants();
  }, [token]);

  // Load orders when restaurant changes
  useEffect(() => {
    if (restaurantId) {
      setSelectedOrder(null);
      setOrderDetails(null);
      fetchOrders();
    }
  }, [restaurantId, token]);

  // Open individual order details
  const handleViewDetails = async (orderId) => {
    try {
      setDetailsLoading(true);
      setError("");
      setMessage("");

      setSelectedOrder(orderId);

      const data = await getOwnerOrderDetails(
        restaurantId,
        orderId,
        token
      );

      setOrderDetails(data);
    } catch (err) {
      setError(err.message);
      setOrderDetails(null);
    } finally {
      setDetailsLoading(false);
    }
  };

  // Update order status
  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      setError("");
      setMessage("");

      await updateOwnerOrderStatus(
        restaurantId,
        orderId,
        token,
        orderStatus
      );

      setMessage("Order status updated successfully.");

      await fetchOrders();

      if (selectedOrder === orderId) {
        await handleViewDetails(orderId);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredOrders =
    filterStatus === "all"
      ? orders
      : orders.filter(
          (order) => order.order_status === filterStatus
        );

  const getNextStatuses = (status) => {
    const transitions = {
      placed: ["confirmed", "cancelled"],
      confirmed: ["preparing", "cancelled"],
      preparing: ["ready"],
      ready: ["completed"],
      completed: [],
      cancelled: [],
    };

    return transitions[status] || [];
  };

  return (
    <div className="owner-orders-page">
      <nav className="navbar">
        <Link to="/" className="logo">
          Brew<span>Hub</span>
        </Link>

        <Link to="/owner/dashboard">Dashboard</Link>
      </nav>

      <main className="owner-container">
        <h1>Manage Orders</h1>

        {restaurants.length > 0 && (
          <div className="owner-restaurant-select">
            <label htmlFor="orderRestaurant">
              Select Restaurant
            </label>

            <select
              id="orderRestaurant"
              value={restaurantId}
              onChange={(e) => setRestaurantId(e.target.value)}
            >
              {restaurants.map((restaurant) => (
                <option
                  key={restaurant.restaurant_id}
                  value={restaurant.restaurant_id}
                >
                  {restaurant.restaurant_name}
                </option>
              ))}
            </select>
          </div>
        )}

        {error && <p className="error-message">{error}</p>}
        {message && <p className="success-message">{message}</p>}

        <div className="owner-order-filter">
          <label htmlFor="statusFilter">Filter by status</label>

          <select
            id="statusFilter"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Orders</option>

            {statuses.map((status) => (
              <option key={status} value={status}>
                {status.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p>Loading orders...</p>
        ) : filteredOrders.length === 0 ? (
          <p>No orders found.</p>
        ) : (
          <div className="owner-order-list">
            {filteredOrders.map((order) => (
              <div className="owner-order-card" key={order.order_id}>
                <div className="owner-order-header">
                  <h3>Order #{order.order_number}</h3>

                  <span className="owner-order-status">
                    {order.order_status}
                  </span>
                </div>

                <p>
                  Customer: {order.customer_name || "Customer"}
                </p>

                <p>
                  Total: ₹
                  {Number(order.total_amount).toFixed(2)}
                </p>

                <p>
                  Date:{" "}
                  {new Date(order.created_at).toLocaleString()}
                </p>

                <div className="owner-order-actions">
                  <button
                    onClick={() =>
                      handleViewDetails(order.order_id)
                    }
                  >
                    View Details
                  </button>

                  {getNextStatuses(order.order_status).length > 0 && (
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        const nextStatus = e.target.value;

                        if (nextStatus) {
                          handleStatusChange(
                            order.order_id,
                            nextStatus
                          );

                          e.target.value = "";
                        }
                      }}
                    >
                      <option value="" disabled>
                        Update Status
                      </option>

                      {getNextStatuses(order.order_status).map(
                        (status) => (
                          <option key={status} value={status}>
                            {status.replaceAll("_", " ")}
                          </option>
                        )
                      )}
                    </select>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedOrder && (
          <section className="owner-order-details">
            <div className="owner-order-header">
              <h2>Order Details</h2>

              <button
                onClick={() => {
                  setSelectedOrder(null);
                  setOrderDetails(null);
                }}
              >
                Close
              </button>
            </div>

            {detailsLoading ? (
              <p>Loading order details...</p>
            ) : orderDetails ? (
              <>
                <h3>
                  Order #{orderDetails.order?.order_number}
                </h3>

                <p>
                  Customer:{" "}
                  {orderDetails.order?.customer_name}
                </p>

                <p>
                  Email: {orderDetails.order?.customer_email}
                </p>

                <p>
                  Phone: {orderDetails.order?.customer_phone}
                </p>

                <p>
                  Status: {orderDetails.order?.order_status}
                </p>

                <h3>Ordered Products</h3>

                {(orderDetails.items || []).map((item) => (
                  <div
                    className="owner-order-item"
                    key={item.order_item_id}
                  >
                    <p>{item.product_name}</p>
                    <p>Quantity: {item.quantity}</p>
                    <p>
                      Unit Price: ₹
                      {Number(item.unit_price).toFixed(2)}
                    </p>
                    <p>
                      Subtotal: ₹
                      {Number(item.subtotal).toFixed(2)}
                    </p>
                  </div>
                ))}

                <h3>Payment Information</h3>

                {(orderDetails.payments || []).map((payment) => (
                  <div key={payment.payment_id}>
                    <p>Method: {payment.payment_method}</p>
                    <p>Status: {payment.payment_status}</p>
                    <p>
                      Amount: ₹
                      {Number(payment.amount).toFixed(2)}
                    </p>
                  </div>
                ))}

                <h3>
                  Order Total: ₹
                  {Number(
                    orderDetails.order?.total_amount || 0
                  ).toFixed(2)}
                </h3>
              </>
            ) : (
              <p>No order details available.</p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default OwnerOrders;
