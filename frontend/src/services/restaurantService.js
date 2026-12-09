const API_URL = "http://localhost:8000/api";

// Get all restaurants
export const getRestaurants = async () => {
  try {
    const response = await fetch(`${API_URL}/restaurants`);

    if (!response.ok) {
      throw new Error("Failed to fetch restaurants");
    }
    const data = await response.json();
    return data.restaurants;
  } catch (error) {
    console.error("Restaurant API error:", error.message);
    throw error;
  }
};

// Search by PIN code or restaurant name
export const searchRestaurants = async (search) => {
  try {
    const response = await fetch(
      `${API_URL}/restaurants/unified-search?search=${encodeURIComponent(search)}`,
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Search failed");
    }

    return data.restaurants;
  } catch (error) {
    console.error("Search API error:", error.message);
    throw error;
  }
};
// Get all categories
export const getCategories = async () => {
  try {
    const response = await fetch(`${API_URL}/categories`);

    if (!response.ok) {
      throw new Error("Failed to fetch categories");
    }

    const data = await response.json();
    return data.categories;
  } catch (error) {
    console.error("Category API error:", error.message);
    throw error;
  }
};

// Get restaurants by category
export const getRestaurantsByCategory = async (categoryId) => {
  try {
    const response = await fetch(
      `${API_URL}/restaurants/category/${categoryId}`,
    );

    if (!response.ok) {
      throw new Error("Failed to filter restaurants");
    }

    const data = await response.json();
    return data.restaurants;
  } catch (error) {
    console.error("Category filter error:", error.message);
    throw error;
  }
};
export const getProductsByRestaurant = async (restaurantId) => {
  try {
    const response = await fetch(
      `${API_URL}/products/restaurant/${restaurantId}`,
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch products");
    }

    return data.products;
  } catch (error) {
    console.error("Product API error:", error.message);
    throw error;
  }
};
export const getRestaurantById = async (restaurantId) => {
  try {
    const response = await fetch(`${API_URL}/restaurants/${restaurantId}`);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch restaurant");
    }

    return data.restaurant;
  } catch (error) {
    console.error("Restaurant details API error:", error.message);
    throw error;
  }
};
// Get restaurant details by ID
export const getRestaurantDetailsById = async (restaurantId) => {
  try {
    const response = await fetch(`${API_URL}/restaurants/${restaurantId}`);

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch restaurant");
    }

    return data.restaurant;
  } catch (error) {
    console.error("Restaurant details API error:", error.message);
    throw error;
  }
};
