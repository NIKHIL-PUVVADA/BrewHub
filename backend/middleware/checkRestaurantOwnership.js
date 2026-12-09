const pool = require("../config/db");

const checkRestaurantOwnership = async (req, res, next) => {
  try {
    const restaurantId = Number(req.params.restaurantId);

    if (!Number.isInteger(restaurantId) || restaurantId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    const result = await pool.query(
      `SELECT restaurant_id
       FROM restaurant_owners
       WHERE user_id = $1
       AND restaurant_id = $2`,
      [req.user.userId, restaurantId],
    );

    if (result.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this restaurant.",
      });
    }

    req.restaurantId = restaurantId;

    next();
  } catch (error) {
    console.error("Restaurant ownership check error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to verify restaurant ownership.",
    });
  }
};

module.exports = checkRestaurantOwnership;
