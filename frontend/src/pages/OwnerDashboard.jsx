
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getMyRestaurants,
  getOwnerDashboard,
} from "../services/ownerService";
import "../App.css";

function OwnerDashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [restaurants, setRestaurants] = useState([]);
  const [restaurantId, setRestaurantId] = useState("");
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch restaurants assigned to the logged-in owner
  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const data = await getMyRestaurants(token);

        setRestaurants(data.restaurants || []);

        if (data.restaurants?.length > 0) {
          setRestaurantId(String(data.restaurants[0].restaurant_id));
        } else {
          setError("No restaurants are assigned to your account.");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchRestaurants();
  }, [token]);

  // Fetch dashboard whenever the selected restaurant changes
  useEffect(() => {
    if (!restaurantId || !token) return;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");
      setDashboard(null);

      try {
        const data = await getOwnerDashboard(restaurantId, token);
        setDashboard(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [restaurantId, token]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="owner-dashboard">
      <nav className="navbar">
        <Link to="/" className="logo">
          Brew<span>Hub</span>
        </Link>

        <div>
          <span>
            Welcome, {user?.full_name || user?.fullName}
          </span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="owner-container">
        <h1>Restaurant Owner Dashboard</h1>

        {restaurants.length > 0 && (
          <div className="owner-restaurant-select">
            <label htmlFor="restaurantSelect">
              Select Restaurant
            </label>

            <select
              id="restaurantSelect"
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

        {loading && <p>Loading dashboard...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && dashboard && (
          <>
            <h2>{dashboard.restaurant.restaurant_name}</h2>

            <div className="owner-stats">
              <div className="owner-stat-card">
                <h3>Total Products</h3>
                <p>{dashboard.stats.total_products}</p>
              </div>

              <div className="owner-stat-card">
                <h3>Available Products</h3>
                <p>{dashboard.stats.available_products}</p>
              </div>

              <div className="owner-stat-card">
                <h3>Total Orders</h3>
                <p>{dashboard.stats.total_orders}</p>
              </div>

              <div className="owner-stat-card">
                <h3>Total Revenue</h3>
                <p>
                  ₹{Number(dashboard.stats.total_revenue).toFixed(2)}
                </p>
              </div>
            </div>

            <div className="owner-actions">
              <Link to="/owner/products">Manage Products</Link>
              <Link to="/owner/orders">Manage Orders</Link>
              <Link to="/owner/reports">Sales Reports</Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default OwnerDashboard;
