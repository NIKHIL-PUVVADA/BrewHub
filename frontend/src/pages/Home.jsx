import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";


import {
  getRestaurants,
  searchRestaurants,
  getCategories,
  getRestaurantsByCategory,
} from "../services/restaurantService";

import "../App.css";

function Home() {
  const navigate = useNavigate();
  const { addToCart, cartCount } = useCart();
  const [restaurants, setRestaurants] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const { user, isAuthenticated, logout } = useAuth();
  const handleLogout = () => {
  logout();
  navigate("/");
  };

  

  // Load all restaurants
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const data = await getRestaurants();
        setRestaurants(data);
      } catch {
        setError("Unable to load restaurants.");
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  // Load categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        console.error("Unable to load categories:", err.message);
      }
    };

    fetchCategories();
  }, []);

  // Search by PIN code or restaurant name
  const handleSearch = async () => {
    const value = searchTerm.trim();

    if (!value) {
      setSearchMessage("Please enter a PIN code or restaurant name.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSearchMessage("");
      setSelectedCategory(null);

      const data = await searchRestaurants(value);
      setRestaurants(data);

      if (data.length === 0) {
        setSearchMessage("No matching restaurants found.");
      }
    } catch (err) {
      setError(err.message || "Unable to search restaurants.");
    } finally {
      setLoading(false);
    }
  };

  // Restore all restaurants
  const handleClearSearch = async () => {
    try {
      setSearchTerm("");
      setSelectedCategory(null);
      setLoading(true);
      setError("");
      setSearchMessage("");

      const data = await getRestaurants();
      setRestaurants(data);
    } catch {
      setError("Unable to load restaurants.");
    } finally {
      setLoading(false);
    }
  };

  // Filter restaurants by category
  const handleCategoryFilter = async (categoryId) => {
    try {
      setSelectedCategory(categoryId);
      setSearchTerm("");
      setSearchMessage("");
      setError("");
      setLoading(true);

      const data = await getRestaurantsByCategory(categoryId);
      setRestaurants(data);

      if (data.length === 0) {
        setSearchMessage("No restaurants found in this category.");
      }
    } catch {
      setError("Unable to filter restaurants.");
    } finally {
      setLoading(false);
    }
  };

  // Show all categories
  const handleAllCategories = async () => {
    try {
      setSelectedCategory(null);
      setSearchTerm("");
      setSearchMessage("");
      setError("");
      setLoading(true);

      const data = await getRestaurants();
      setRestaurants(data);
    } catch {
      setError("Unable to load restaurants.");
    } finally {
      setLoading(false);
    }
  };
  


  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
      <div className="logo">
        Brew<span>Hub</span>
      </div>

      <button
        className="menu-toggle"
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <div className={`navbar-menu ${menuOpen ? "open" : ""}`}>
        <div className="nav-links">
          <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <a href="#restaurants" onClick={() => setMenuOpen(false)}>Restaurants</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <Link
            to="/cart"
            className="navbar-cart"
            onClick={() => setMenuOpen(false)}
          >
            🛒 Cart ({cartCount})
          </Link>
          <Link to="/orders" className="auth-nav-link">
            My Orders
          </Link>
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              <span className="welcome-user">
                Hi, {user.full_name}
              </span>

              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="auth-nav-btn"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="auth-nav-link"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>

              <Link
                to="/register"
                className="auth-nav-btn"
                onClick={() => setMenuOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">

          <p className="hero-tag">
            GOOD FOOD. GOOD MOOD.
          </p>

          <h1>
            Your favourite food,
            <br />
            just a click away.
          </h1>

          <p className="hero-description">
            Discover amazing cafes and restaurants.
            Order online and pick up when it's ready.
          </p>

          {/* Search */}
          <div className="hero-search">
            <input
              type="text"
              placeholder="Enter PIN code or restaurant name"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setSearchMessage("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch();
                }
              }}
            />

            <button
              onClick={handleSearch}
              disabled={loading}
            >
              Explore
            </button>
          </div>

          {searchMessage && (
            <p className="search-message">
              {searchMessage}
            </p>
          )}

        </div>

        <div className="hero-decoration">
          ☕
        </div>
      </section>

      {/* Restaurants Section */}
      <section className="restaurants-section" id="restaurants">

        <div className="section-heading">
          <div>
            <p className="section-tag">EXPLORE BREWHUB</p>
            <h2>Explore Restaurants</h2>
            <p>Discover places you'll love.</p>
          </div>

          <span className="restaurant-count">
            {restaurants.length} Restaurants
          </span>
        </div>

        {searchTerm && (
          <button
            className="clear-search-btn"
            onClick={handleClearSearch}
            disabled={loading}
          >
            Clear Search ×
          </button>
        )}

        {/* Category Filters */}
        <div className="category-filter">

          <button
            className={
              selectedCategory === null
                ? "category-btn active"
                : "category-btn"
            }
            onClick={handleAllCategories}
            disabled={loading}
          >
            All
          </button>

          {categories.map((category) => (
            <button
              key={category.category_id}
              className={
                selectedCategory === category.category_id
                  ? "category-btn active"
                  : "category-btn"
              }
              onClick={() =>
                handleCategoryFilter(category.category_id)
              }
              disabled={loading}
            >
              {category.category_name}
            </button>
          ))}

        </div>

        {loading && <p>Loading restaurants...</p>}

        {error && (
          <p className="error-message">{error}</p>
        )}

        {!loading && !error && restaurants.length > 0 && (

          <div className="restaurant-grid">

            {restaurants.map((restaurant) => (
              <div
                className="restaurant-card"
                key={restaurant.restaurant_id}
                onClick={() =>
                  navigate(`/restaurant/${restaurant.restaurant_id}`)
                }
                role="link"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigate(`/restaurant/${restaurant.restaurant_id}`);
                  }
                }}
              >

                <div className="restaurant-image">
                  ☕
                </div>

                <div className="restaurant-info">

                  <h3>{restaurant.restaurant_name}</h3>

                  <p>{restaurant.description}</p>

                  <span>
                    {restaurant.address}, {restaurant.city}
                  </span>

                </div>

              </div>
            ))}

          </div>
        )}

        {!loading && !error && restaurants.length === 0 && (
          <p className="search-message">
            {searchMessage || "No restaurants available."}
          </p>
        )}

      </section>

      {/* Footer */}
      <footer id="about">
        <h2>BrewHub</h2>
        <p>Good food, great moments.</p>
      </footer>

    </div>
  );
}

export default Home;
