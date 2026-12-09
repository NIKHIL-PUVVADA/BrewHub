
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

import { createOrder } from "../services/orderService";
import { createPayment } from "../services/paymentService";

import "../App.css";

function Checkout() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    cartRestaurantId,
    clearCart,
  } = useCart();

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderDetails, setOrderDetails] = useState(null);
  const [paymentError, setPaymentError] = useState("");

  const today = new Date();

  const minDate =
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    setError("");
    setPaymentError("");

    if (!pickupDate || !pickupTime) {
      setError("Please select your pickup date and time.");
      return;
    }

    if (!cartRestaurantId || cartItems.length === 0) {
      setError("Your cart is empty or restaurant information is missing.");
      return;
    }

    const selectedPickup = new Date(`${pickupDate}T${pickupTime}`);

    if (
      Number.isNaN(selectedPickup.getTime()) ||
      selectedPickup <= new Date()
    ) {
      setError("Please select a future pickup date and time.");
      return;
    }

    const orderData = {
      restaurantId: cartRestaurantId,
      items: cartItems.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
      })),
      pickupTime: `${pickupDate}T${pickupTime}`,
    };

    try {
      setLoading(true);

      // STEP 1: Create the order
      const orderResponse = await createOrder(orderData, token);

      const orderId = orderResponse.order.order_id;

      // STEP 2: Create the payment record
      const paymentData = {
        orderId: orderId,
        paymentMethod: paymentMethod,
        paymentStatus:
          paymentMethod === "cash" ? "pending" : "successful",
      };

      let paymentResponse;

      try {
        paymentResponse = await createPayment(paymentData, token);
      } catch (paymentErr) {
        // The order already exists. Do not submit another order.
        setOrderDetails(orderResponse);
        setPaymentError(paymentErr.message);
        clearCart();

        if (paymentErr.message === "SESSION_EXPIRED") {
          logout();
        }

        return;
      }

      // STEP 3: Save confirmation details
      setOrderDetails({
        ...orderResponse,
        payment: paymentResponse.payment,
      });

      // STEP 4: Clear the cart
      clearCart();

    } catch (err) {
      if (
        err.message === "SESSION_EXPIRED" ||
        err.message === "Invalid or expired token."
      ) {
        logout();

        navigate("/login", {
          state: {
            message: "Your session expired. Please log in again.",
          },
        });

        return;
      }

      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ORDER CONFIRMATION
  if (orderDetails) {
    const order = orderDetails.order;
    const payment = orderDetails.payment;

    return (
      <div className="cart-page">
        <nav className="navbar">
          <div className="logo">
            Brew<span>Hub</span>
          </div>
        </nav>

        <section className="cart-container">
          <div className="empty-cart">
            <h2>Order placed successfully!</h2>

            <p>Your BrewHub pickup order has been confirmed.</p>

            <h3>Order Number</h3>
            <strong>{order.order_number}</strong>

            <h3>Pickup Code</h3>
            <strong>{order.pickup_code}</strong>

            <h3>Total Amount</h3>
            <strong>
              ₹{Number(order.total_amount).toFixed(2)}
            </strong>

            <h3>Payment Method</h3>
            <p>
              {payment?.payment_method === "cash"
                ? "Cash on Pickup"
                : payment?.payment_method === "simulated"
                ? "Simulated Online Payment"
                : "Payment record unavailable"}
            </p>

            <h3>Payment Status</h3>
            <strong>
              {payment?.payment_status || "Not recorded"}
            </strong>

            {paymentError && (
              <p className="error-message">
                Order was created, but payment recording failed:
                {" "}{paymentError}
                {" "}Please do not place the order again.
              </p>
            )}

            <p>Order Status: {order.order_status}</p>

            <Link to="/orders" className="shop-btn">
              View My Orders
            </Link>

            <Link to="/" className="shop-btn">
              Back to Home
            </Link>
          </div>
        </section>
      </div>
    );
  }

  // EMPTY CART
  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <nav className="navbar">
          <div className="logo">
            Brew<span>Hub</span>
          </div>

          <Link to="/" className="back-link">
            Home
          </Link>
        </nav>

        <div className="empty-cart">
          <h2>Your cart is empty</h2>

          <p>Add products before proceeding to checkout.</p>

          <Link to="/" className="shop-btn">
            Explore Restaurants
          </Link>
        </div>
      </div>
    );
  }

  // CHECKOUT PAGE
  return (
    <div className="cart-page">
      <nav className="navbar">
        <div className="logo">
          Brew<span>Hub</span>
        </div>

        <Link to="/cart" className="back-link">
          Back to Cart
        </Link>
      </nav>

      <section className="cart-container">
        <div className="cart-heading">
          <p className="section-tag">BREWHUB ORDER</p>

          <h1>Checkout</h1>

          <p>Review your order and select pickup details.</p>
        </div>

        <div className="checkout-content">
          <div className="checkout-items">
            <h2>Order Items</h2>

            {cartItems.map((item) => (
              <div
                className="checkout-item"
                key={item.product_id}
              >
                <div>
                  <h3>{item.product_name}</h3>

                  <p>
                    ₹{Number(item.price).toFixed(2)} × {item.quantity}
                  </p>
                </div>

                <strong>
                  ₹{(
                    Number(item.price) * item.quantity
                  ).toFixed(2)}
                </strong>
              </div>
            ))}

            <form onSubmit={handlePlaceOrder}>
              <h2>Pickup Details</h2>

              <label htmlFor="pickupDate">
                Pickup Date
              </label>

              <input
                id="pickupDate"
                type="date"
                min={minDate}
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                required
              />

              <label htmlFor="pickupTime">
                Pickup Time
              </label>

              <input
                id="pickupTime"
                type="time"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                required
              />

              <h2>Payment Method</h2>

              <label>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash"
                  checked={paymentMethod === "cash"}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value)
                  }
                />
                Cash on Pickup
              </label>

              <label>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="simulated"
                  checked={paymentMethod === "simulated"}
                  onChange={(e) =>
                    setPaymentMethod(e.target.value)
                  }
                />
                Simulated Online Payment
              </label>

              {paymentMethod === "cash" && (
                <p>Pay at the restaurant when collecting your order.</p>
              )}

              {paymentMethod === "simulated" && (
                <p>
                  Development simulation only. No actual payment
                  will be charged.
                </p>
              )}

              {error && (
                <p className="error-message">{error}</p>
              )}

              <button
                type="submit"
                className="checkout-btn"
                disabled={loading}
              >
                {loading
                  ? "Processing..."
                  : "Confirm Order"}
              </button>
            </form>
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Total Items</span>
              <span>{cartCount}</span>
            </div>

            <div className="summary-row">
              <span>Subtotal</span>
              <strong>₹{cartTotal.toFixed(2)}</strong>
            </div>

            <div className="summary-total">
              <span>Total Amount</span>
              <strong>₹{cartTotal.toFixed(2)}</strong>
            </div>

            <p>Pickup order – No delivery charges.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Checkout;
