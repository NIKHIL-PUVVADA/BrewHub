const pool = require("../config/db");
const bcrypt = require("bcryptjs");

const getDashboardStats = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'customer') AS total_customers,
        (SELECT COUNT(*) FROM restaurants) AS total_restaurants,
        (SELECT COUNT(*) FROM orders) AS total_orders,
        (SELECT COALESCE(SUM(amount), 0)
         FROM payments
         WHERE payment_status = 'successful') AS total_revenue
    `);

    return res.status(200).json({
      success: true,
      stats: result.rows[0],
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics.",
    });
  }
};

const createRestaurantOwner = async (req, res) => {
  const { fullName, email, phone, password, restaurantId } = req.body;

  // Validate required fields
  if (!fullName || !email || !phone || !password || !restaurantId) {
    return res.status(400).json({
      success: false,
      message: "All fields are required.",
    });
  }

  if (!/^[6-9]\d{9}$/.test(phone)) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid 10-digit phone number.",
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must contain at least 8 characters.",
    });
  }

  const parsedRestaurantId = Number(restaurantId);

  if (!Number.isInteger(parsedRestaurantId) || parsedRestaurantId <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid restaurant ID.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const normalizedName = fullName.trim();

  if (!normalizedName || !normalizedEmail) {
    return res.status(400).json({
      success: false,
      message: "Name and email cannot be empty.",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check whether restaurant exists and lock it
    const restaurantResult = await client.query(
      `SELECT restaurant_id, restaurant_name
       FROM restaurants
       WHERE restaurant_id = $1
       FOR UPDATE`,
      [parsedRestaurantId],
    );

    if (restaurantResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Restaurant not found.",
      });
    }

    // Check whether restaurant already has an owner
    const ownerResult = await client.query(
      `SELECT owner_id
       FROM restaurant_owners
       WHERE restaurant_id = $1`,
      [parsedRestaurantId],
    );

    if (ownerResult.rows.length > 0) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: "This restaurant already has an owner.",
      });
    }

    // Check duplicate email or phone
    const existingUser = await client.query(
      `SELECT user_id
       FROM users
       WHERE email = $1 OR phone = $2`,
      [normalizedEmail, phone],
    );

    if (existingUser.rows.length > 0) {
      await client.query("ROLLBACK");

      return res.status(409).json({
        success: false,
        message: "Email or phone number is already registered.",
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create owner account. Role is fixed by the backend.
    const userResult = await client.query(
      `INSERT INTO users
       (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'restaurant_owner')
       RETURNING user_id, full_name, email, phone, role, created_at`,
      [normalizedName, normalizedEmail, phone, passwordHash],
    );

    const newUser = userResult.rows[0];

    // Assign owner to restaurant
    await client.query(
      `INSERT INTO restaurant_owners (user_id, restaurant_id)
       VALUES ($1, $2)`,
      [newUser.user_id, parsedRestaurantId],
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Restaurant owner created and assigned successfully.",
      owner: newUser,
      restaurant: restaurantResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Create restaurant owner error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Duplicate email, phone, or restaurant assignment.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create restaurant owner.",
    });
  } finally {
    client.release();
  }
};
const getAllRestaurants = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        r.restaurant_id,
        r.restaurant_name,
        r.is_active,
        ro.owner_id,
        u.user_id,
        u.full_name AS owner_name,
        u.email AS owner_email,
        u.phone AS owner_phone
      FROM restaurants r
      LEFT JOIN restaurant_owners ro
        ON r.restaurant_id = ro.restaurant_id
      LEFT JOIN users u
        ON ro.user_id = u.user_id
      ORDER BY r.restaurant_id;
    `);

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      restaurants: result.rows,
    });
  } catch (error) {
    console.error("Get all restaurants error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch restaurants.",
    });
  }
};
const getAllOwners = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        u.user_id,
        u.full_name,
        u.email,
        u.phone,
        ro.owner_id,
        r.restaurant_id,
        r.restaurant_name
      FROM users u
      INNER JOIN restaurant_owners ro
        ON u.user_id = ro.user_id
      INNER JOIN restaurants r
        ON ro.restaurant_id = r.restaurant_id
      WHERE u.role = 'restaurant_owner'
      ORDER BY u.user_id;
    `);

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      owners: result.rows,
    });
  } catch (error) {
    console.error("Get all owners error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch restaurant owners.",
    });
  }
};

module.exports = {
  getDashboardStats,
  createRestaurantOwner,
  getAllRestaurants,
  getAllOwners,
};
