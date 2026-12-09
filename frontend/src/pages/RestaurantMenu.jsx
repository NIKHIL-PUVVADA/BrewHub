
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getRestaurantDetailsById,
  getProductsByRestaurant,
} from "../services/restaurantService";
import { useCart } from "../context/CartContext";
import "../App.css";


function RestaurantMenu() {
  const { restaurantId } = useParams();
  const { addToCart, cartCount } = useCart();

  const [cartMessage, setCartMessage] = useState("");
  const [restaurant, setRestaurant] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const handleAddToCart = (product) => {
    const result = addToCart(product, Number(restaurantId));
    setCartMessage(result.message);
  };

  useEffect(() => {
    let isActive = true;

    const fetchRestaurantData = async () => {
      try {
        setLoading(true);
        setError("");

        const [restaurantData, productData] = await Promise.all([
          getRestaurantDetailsById(restaurantId),
          getProductsByRestaurant(restaurantId),
        ]);

        if (isActive) {
          setRestaurant(restaurantData);
          setProducts(productData);
        }
      } catch (error) {
        if (isActive) {
          setError(error.message || "Unable to load restaurant details.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchRestaurantData();

    return () => {
      isActive = false;
    };
  }, [restaurantId]);

  if (loading) {
    return <div className="menu-status">Loading restaurant menu...</div>;
  }

  if (error) {
    return (
      <div className="menu-status">
        <p className="error-message">{error}</p>
        <Link to="/">Back to restaurants</Link>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="menu-status">
        <p>Restaurant not found.</p>
        <Link to="/">Back to restaurants</Link>
      </div>
    );
  }

  return (
    <div className="menu-page">
      <nav className="navbar">
        <div className="logo">
          Brew<span>Hub</span>
        </div>

        <div className="navbar-actions">
          <Link to="/" className="back-link">
            Back to Restaurants
          </Link>

          <Link to="/cart" className="navbar-cart">
            🛒 Cart ({cartCount})
          </Link>
        </div>
      </nav>

      <section className="menu-header">
        <p className="section-tag">BREWHUB MENU</p>

        <h1>{restaurant.restaurant_name}</h1>

        <p>{restaurant.description}</p>

        <div className="restaurant-details">
          <p>
            <strong>Address:</strong> {restaurant.address}
          </p>

          <p>
            <strong>City:</strong> {restaurant.city}
            {restaurant.state ? `, ${restaurant.state}` : ""}
          </p>

          <p>
            <strong>Phone:</strong> {restaurant.phone}
          </p>
        </div>
      </section>

      <section className="menu-section">
        <div className="menu-section-heading">
          <p className="section-tag">EXPLORE OUR FOOD</p>
          <h2>Our Menu</h2>
        </div>

        {cartMessage && (
          <p className="cart-message">{cartMessage}</p>
        )}

        {products.length === 0 ? (
          <p>No products are currently available at this restaurant.</p>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <div className="product-card" key={product.product_id}>
                <div className="product-image">☕</div>

                <div className="product-info">
                  <span className="product-category">
                    {product.category_name}
                  </span>

                  <h3>{product.product_name}</h3>

                  <p>{product.description}</p>

                  <div className="product-bottom">
                    <strong>
                      ₹{Number(product.price).toFixed(2)}
                    </strong>

                    <button
                      className="add-btn"
                      type="button"
                      onClick={() => handleAddToCart(product)}
                    >
                      Add +
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default RestaurantMenu;
