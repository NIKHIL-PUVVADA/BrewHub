
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getMyRestaurants,
  getOwnerProducts,
  addOwnerProduct,
  updateOwnerProduct,
  updateOwnerProductAvailability,
  deleteOwnerProduct,
} from "../services/ownerService";
import "../App.css";

function OwnerProducts() {
  const { token } = useAuth();

  const [restaurants, setRestaurants] = useState([]);
  const [restaurantId, setRestaurantId] = useState("");

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const emptyForm = {
    productName: "",
    categoryId: "",
    description: "",
    price: "",
    imageUrl: "",
  };

  const [form, setForm] = useState(emptyForm);

  // Load restaurants assigned to the owner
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

  // Load categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(
          "http://localhost:8000/api/categories"
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch categories.");
        }

        setCategories(data.categories || []);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchCategories();
  }, []);

  // Load products for selected restaurant
  const fetchProducts = async () => {
    if (!restaurantId || !token) return;

    try {
      setLoading(true);
      setError("");

      const data = await getOwnerProducts(restaurantId, token);
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (restaurantId) {
      setForm(emptyForm);
      setEditingId(null);
      fetchProducts();
    }
  }, [restaurantId, token]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    const productData = {
      productName: form.productName.trim(),
      categoryId: Number(form.categoryId),
      description: form.description.trim(),
      price: Number(form.price),
      imageUrl: form.imageUrl.trim() || null,
    };

    try {
      if (editingId) {
        await updateOwnerProduct(
          restaurantId,
          editingId,
          token,
          productData
        );

        setMessage("Product updated successfully.");
      } else {
        await addOwnerProduct(
          restaurantId,
          token,
          productData
        );

        setMessage("Product added successfully.");
      }

      setForm(emptyForm);
      setEditingId(null);

      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.product_id);

    setForm({
      productName: product.product_name,
      categoryId: String(product.category_id),
      description: product.description || "",
      price: String(product.price),
      imageUrl: product.image_url || "",
    });

    setMessage("");
    setError("");
  };

  const handleAvailability = async (product) => {
    try {
      setError("");
      setMessage("");

      await updateOwnerProductAvailability(
        restaurantId,
        product.product_id,
        token,
        !product.is_available
      );

      setMessage("Product availability updated.");
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm("Are you sure you want to disable this product?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await deleteOwnerProduct(
        restaurantId,
        productId,
        token
      );

      setMessage("Product disabled successfully.");
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading && restaurants.length === 0) {
    return <p>Loading restaurants...</p>;
  }

  return (
    <div className="owner-products-page">
      <nav className="navbar">
        <Link to="/" className="logo">
          Brew<span>Hub</span>
        </Link>

        <Link to="/owner/dashboard">Dashboard</Link>
      </nav>

      <main className="owner-container">
        <h1>Manage Products</h1>

        {restaurants.length > 0 && (
          <div className="owner-restaurant-select">
            <label htmlFor="productRestaurant">
              Select Restaurant
            </label>

            <select
              id="productRestaurant"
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

        {restaurantId && (
          <>
            <form
              className="owner-product-form"
              onSubmit={handleSubmit}
            >
              <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

              <input
                name="productName"
                placeholder="Product name"
                value={form.productName}
                onChange={handleChange}
                required
              />

              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>

                {categories.map((category) => (
                  <option
                    key={category.category_id}
                    value={category.category_id}
                  >
                    {category.category_name}
                  </option>
                ))}
              </select>

              <textarea
                name="description"
                placeholder="Product description"
                value={form.description}
                onChange={handleChange}
              />

              <input
                type="number"
                name="price"
                placeholder="Price"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
              />

              <input
                name="imageUrl"
                placeholder="Image URL"
                value={form.imageUrl}
                onChange={handleChange}
              />

              <button type="submit">
                {editingId ? "Update Product" : "Add Product"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                >
                  Cancel Edit
                </button>
              )}
            </form>

            <h2>Restaurant Products ({products.length})</h2>

            {loading ? (
              <p>Loading products...</p>
            ) : products.length === 0 ? (
              <p>No products found for this restaurant.</p>
            ) : (
              <div className="owner-product-list">
                {products.map((product) => (
                  <div
                    className="owner-product-card"
                    key={product.product_id}
                  >
                    {product.image_url && (
                      <img
                        src={product.image_url}
                        alt={product.product_name}
                      />
                    )}

                    <h3>{product.product_name}</h3>
                    <p>{product.category_name}</p>
                    <p>₹{Number(product.price).toFixed(2)}</p>

                    <p>
                      Status:{" "}
                      {product.is_available
                        ? "Available"
                        : "Unavailable"}
                    </p>

                    <button onClick={() => handleEdit(product)}>
                      Edit
                    </button>

                    <button
                      onClick={() => handleAvailability(product)}
                    >
                      {product.is_available ? "Disable" : "Enable"}
                    </button>

                    <button
                      onClick={() => handleDelete(product.product_id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default OwnerProducts;
