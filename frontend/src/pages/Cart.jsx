
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../App.css";

function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
  } = useCart();

  return (
    <div className="cart-page">
      <nav className="navbar">
        <Link to="/" className="logo">
          Brew<span>Hub</span>
        </Link>

        <Link to="/" className="back-link">
          Continue Shopping
        </Link>
      </nav>

      <section className="cart-container">
        <div className="cart-heading">
          <p className="section-tag">YOUR SELECTION</p>
          <h1>Shopping Cart</h1>
          <p>{cartCount} items in your cart</p>
        </div>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <h2>Your cart is empty</h2>
            <p>Add some delicious items from our restaurants.</p>

            <Link to="/" className="shop-btn">
              Explore Restaurants
            </Link>
          </div>
        ) : (
          <div className="cart-content">
            <div className="cart-items">
              {cartItems.map((item) => (
                <div className="cart-item" key={item.product_id}>
                  <div className="cart-item-image">☕</div>

                  <div className="cart-item-info">
                    <h3>{item.product_name}</h3>

                    <p>{item.category_name}</p>

                    <strong>
                      ₹{Number(item.price).toFixed(2)}
                    </strong>

                    <div className="quantity-controls">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.product_id, -1)
                        }
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.product_id, 1)
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-actions">
                    <strong>
                      ₹
                      {(
                        Number(item.price) * item.quantity
                      ).toFixed(2)}
                    </strong>

                    <button
                      className="remove-btn"
                      type="button"
                      onClick={() =>
                        removeFromCart(item.product_id)
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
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
                <span>Total</span>
                <strong>₹{cartTotal.toFixed(2)}</strong>
              </div>
              
              <Link to="/checkout" className="checkout-btn">
                Proceed to Checkout
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default Cart;
