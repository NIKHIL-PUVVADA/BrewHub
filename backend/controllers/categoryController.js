const pool = require("../config/db");

// GET all active categories
const getAllCategories = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT category_id, category_name, image_url
       FROM categories
       WHERE is_active = TRUE
       ORDER BY category_id`,
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      categories: result.rows,
    });
  } catch (error) {
    console.error("Error fetching categories:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};

module.exports = { getAllCategories };
