const pool = require("../config/db");

// GET all restaurants
const getAllRestaurants = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
             FROM restaurants
             WHERE is_active = TRUE
             ORDER BY restaurant_id`,
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      restaurants: result.rows,
    });
  } catch (error) {
    console.error("Error fetching restaurants:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch restaurants",
    });
  }
};
// GET restaurants by PIN code
const getRestaurantsByPincode = async (req, res) => {
  try {
    const { pincode } = req.params;

    // Validate PIN code
    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit PIN code",
      });
    }

    const result = await pool.query(
      `SELECT r.*
       FROM restaurants r
       INNER JOIN restaurant_pincodes rp
       ON r.restaurant_id = rp.restaurant_id
       WHERE rp.pincode = $1
       AND r.is_active = TRUE
       ORDER BY r.restaurant_id`,
      [pincode],
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      restaurants: result.rows,
    });
  } catch (error) {
    console.error("Error fetching restaurants by PIN code:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch restaurants",
    });
  }
};
// SEARCH restaurants by name
const searchRestaurants = async (req, res) => {
  try {
    const { name } = req.query;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Restaurant name is required",
      });
    }

    const result = await pool.query(
      `SELECT *
       FROM restaurants
       WHERE is_active = TRUE
       AND restaurant_name ILIKE $1
       ORDER BY restaurant_id`,
      [`%${name.trim()}%`],
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      restaurants: result.rows,
    });
  } catch (error) {
    console.error("Restaurant search error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to search restaurants",
    });
  }
};
// SEARCH by PIN code or restaurant name
const searchRestaurantsUnified = async (req, res) => {
  try {
    const { search } = req.query;

    if (!search || !search.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a PIN code or restaurant name",
      });
    }

    const value = search.trim();

    let result;

    if (/^\d+$/.test(value)) {
      if (!/^\d{6}$/.test(value)) {
        return res.status(400).json({
          success: false,
          message: "PIN code must contain exactly 6 digits",
        });
      }

      result = await pool.query(
        `SELECT r.*
         FROM restaurants r
         INNER JOIN restaurant_pincodes rp
         ON r.restaurant_id = rp.restaurant_id
         WHERE rp.pincode = $1
         AND r.is_active = TRUE
         ORDER BY r.restaurant_id`,
        [value],
      );
    } else {
      result = await pool.query(
        `SELECT *
         FROM restaurants
         WHERE is_active = TRUE
         AND restaurant_name ILIKE $1
         ORDER BY restaurant_id`,
        [`%${value}%`],
      );
    }

    res.status(200).json({
      success: true,
      count: result.rows.length,
      restaurants: result.rows,
    });
  } catch (error) {
    console.error("Unified restaurant search error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to search restaurants",
    });
  }
};
const getRestaurantsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    if (!/^\d+$/.test(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const result = await pool.query(
      `SELECT DISTINCT r.*
       FROM restaurants r
       INNER JOIN products p
         ON r.restaurant_id = p.restaurant_id
       WHERE p.category_id = $1
         AND p.is_available = TRUE
         AND r.is_active = TRUE
       ORDER BY r.restaurant_id`,
      [Number(categoryId)],
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      restaurants: result.rows,
    });
  } catch (error) {
    console.error("Error fetching restaurants by category:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch restaurants by category",
    });
  }
};
// GET restaurant details by ID
const getRestaurantById = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    if (!/^\d+$/.test(restaurantId) || Number(restaurantId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID",
      });
    }

    const result = await pool.query(
      `SELECT *
       FROM restaurants
       WHERE restaurant_id = $1
       AND is_active = TRUE`,
      [Number(restaurantId)],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    res.status(200).json({
      success: true,
      restaurant: result.rows[0],
    });
  } catch (error) {
    console.error("Error fetching restaurant details:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch restaurant details",
    });
  }
};

module.exports = {
  getAllRestaurants,
  getRestaurantsByPincode,
  searchRestaurants,
  searchRestaurantsUnified,
  getRestaurantsByCategory,
  getRestaurantById,
};
