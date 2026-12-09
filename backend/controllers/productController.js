const pool = require("../config/db");

const getProductsByRestaurant = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    if (!/^\d+$/.test(restaurantId) || Number(restaurantId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID",
      });
    }

    const result = await pool.query(
      `SELECT
          p.product_id,
          p.restaurant_id,
          p.product_name,
          p.description,
          p.price,
          p.image_url,
          p.category_id,
          c.category_name
       FROM products p
       INNER JOIN categories c
         ON p.category_id = c.category_id
       WHERE p.restaurant_id = $1
         AND p.is_available = TRUE
       ORDER BY p.product_id`,
      [Number(restaurantId)],
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      products: result.rows,
    });
  } catch (error) {
    console.error("Error fetching restaurant products:", error.message);
    // console.error("Error fetching restaurants:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch restaurant products",
    });
  }
};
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
  getProductsByRestaurant,
  getRestaurantById,
};
