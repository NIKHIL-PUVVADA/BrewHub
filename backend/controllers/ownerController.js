const pool = require("../config/db");

const getOwnerDashboard = async (req, res) => {
  try {
    const restaurantId = req.restaurantId;

    const result = await pool.query(
      `SELECT
        (SELECT COUNT(*)
         FROM products
         WHERE restaurant_id = $1) AS total_products,

        (SELECT COUNT(*)
         FROM products
         WHERE restaurant_id = $1
         AND is_available = true) AS available_products,

        (SELECT COUNT(*)
         FROM orders
         WHERE restaurant_id = $1) AS total_orders,

        (SELECT COALESCE(SUM(p.amount), 0)
         FROM payments p
         JOIN orders o ON p.order_id = o.order_id
         WHERE o.restaurant_id = $1
         AND p.payment_status = 'successful') AS total_revenue`,
      [restaurantId],
    );

    const restaurant = await pool.query(
      `SELECT restaurant_id, restaurant_name
       FROM restaurants
       WHERE restaurant_id = $1`,
      [restaurantId],
    );

    return res.status(200).json({
      success: true,
      restaurant: restaurant.rows[0],
      stats: result.rows[0],
    });
  } catch (error) {
    console.error("Owner dashboard error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch owner dashboard.",
    });
  }
};

// Get all products belonging to the owner's restaurant
const getOwnerProducts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
          p.product_id,
          p.restaurant_id,
          p.product_name,
          p.description,
          p.price,
          p.image_url,
          p.is_available,
          p.category_id,
          c.category_name
       FROM products p
       LEFT JOIN categories c
         ON p.category_id = c.category_id
       WHERE p.restaurant_id = $1
       ORDER BY p.product_id DESC`,
      [req.restaurantId],
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      products: result.rows,
    });
  } catch (error) {
    console.error("Get owner products error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products.",
    });
  }
};

// Add a new product
const addOwnerProduct = async (req, res) => {
  const { productName, description, categoryId, price, imageUrl } = req.body;

  if (!productName || !categoryId || price === undefined) {
    return res.status(400).json({
      success: false,
      message: "Product name, category and price are required.",
    });
  }

  const parsedCategoryId = Number(categoryId);
  const parsedPrice = Number(price);

  if (
    !Number.isInteger(parsedCategoryId) ||
    parsedCategoryId <= 0 ||
    !Number.isFinite(parsedPrice) ||
    parsedPrice <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid category and positive price.",
    });
  }

  try {
    const category = await pool.query(
      "SELECT category_id FROM categories WHERE category_id = $1",
      [parsedCategoryId],
    );

    if (category.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Category not found.",
      });
    }

    const result = await pool.query(
      `INSERT INTO products
        (restaurant_id, category_id, product_name, description, price, image_url)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        req.restaurantId,
        parsedCategoryId,
        productName.trim(),
        description || null,
        parsedPrice,
        imageUrl || null,
      ],
    );

    return res.status(201).json({
      success: true,
      message: "Product added successfully.",
      product: result.rows[0],
    });
  } catch (error) {
    console.error("Add owner product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to add product.",
    });
  }
};

// Update product details
const updateOwnerProduct = async (req, res) => {
  const { restaurantId, productId } = req.params;
  const { productName, description, categoryId, price, imageUrl } = req.body;

  const parsedProductId = Number(productId);
  const parsedCategoryId = Number(categoryId);
  const parsedPrice = Number(price);

  if (
    !Number.isInteger(parsedProductId) ||
    parsedProductId <= 0 ||
    !productName?.trim() ||
    !Number.isInteger(parsedCategoryId) ||
    parsedCategoryId <= 0 ||
    !Number.isFinite(parsedPrice) ||
    parsedPrice <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide a valid product name, category and price.",
    });
  }

  try {
    const category = await pool.query(
      "SELECT category_id FROM categories WHERE category_id = $1",
      [parsedCategoryId],
    );

    if (category.rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Category not found.",
      });
    }

    const result = await pool.query(
      `UPDATE products
       SET product_name = $1,
           description = $2,
           category_id = $3,
           price = $4,
           image_url = $5
       WHERE product_id = $6
         AND restaurant_id = $7
       RETURNING *`,
      [
        productName.trim(),
        description || null,
        parsedCategoryId,
        parsedPrice,
        imageUrl || null,
        parsedProductId,
        req.restaurantId,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found in your restaurant.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product: result.rows[0],
    });
  } catch (error) {
    console.error("Update owner product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update product.",
    });
  }
};

// Change product availability
const updateOwnerProductAvailability = async (req, res) => {
  const { productId } = req.params;
  const { isAvailable } = req.body;

  const parsedProductId = Number(productId);

  if (
    !Number.isInteger(parsedProductId) ||
    parsedProductId <= 0 ||
    typeof isAvailable !== "boolean"
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide a valid product ID and boolean isAvailable value.",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE products
       SET is_available = $1
       WHERE product_id = $2
         AND restaurant_id = $3
       RETURNING product_id, product_name, is_available`,
      [isAvailable, parsedProductId, req.restaurantId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found in your restaurant.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product availability updated successfully.",
      product: result.rows[0],
    });
  } catch (error) {
    console.error("Product availability error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update product availability.",
    });
  }
};

// Remove product from the customer-facing menu
// Soft removal preserves historical order information.
const deleteOwnerProduct = async (req, res) => {
  const parsedProductId = Number(req.params.productId);

  if (!Number.isInteger(parsedProductId) || parsedProductId <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid product ID.",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE products
       SET is_available = false
       WHERE product_id = $1
         AND restaurant_id = $2
       RETURNING product_id, product_name, is_available`,
      [parsedProductId, req.restaurantId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found in your restaurant.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product removed from the menu.",
      product: result.rows[0],
    });
  } catch (error) {
    console.error("Delete owner product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to remove product.",
    });
  }
};

const getOwnerOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
          o.order_id,
          o.order_number,
          o.restaurant_id,
          o.total_amount,
          o.order_status,
          o.pickup_time,
          o.pickup_code,
          o.created_at,
          u.user_id,
          u.full_name AS customer_name,
          u.email AS customer_email,
          u.phone AS customer_phone
       FROM orders o
       JOIN users u ON o.user_id = u.user_id
       WHERE o.restaurant_id = $1
       ORDER BY o.created_at DESC`,
      [req.restaurantId],
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      orders: result.rows,
    });
  } catch (error) {
    console.error("Get owner orders error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch restaurant orders.",
    });
  }
};

const getOwnerOrderDetails = async (req, res) => {
  const orderId = Number(req.params.orderId);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }

  try {
    // Get order and customer details
    const orderResult = await pool.query(
      `SELECT
          o.*,
          u.full_name AS customer_name,
          u.email AS customer_email,
          u.phone AS customer_phone
       FROM orders o
       JOIN users u ON o.user_id = u.user_id
       WHERE o.order_id = $1
         AND o.restaurant_id = $2`,
      [orderId, req.restaurantId],
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found in your restaurant.",
      });
    }

    // Get order items
    const itemsResult = await pool.query(
      `SELECT
          order_item_id,
          product_id,
          product_name,
          quantity,
          unit_price,
          subtotal
       FROM order_items
       WHERE order_id = $1
       ORDER BY order_item_id`,
      [orderId],
    );

    // Get payment details
    const paymentResult = await pool.query(
      `SELECT
          payment_id,
          payment_method,
          payment_status,
          amount,
          transaction_reference,
          paid_at
       FROM payments
       WHERE order_id = $1`,
      [orderId],
    );

    return res.status(200).json({
      success: true,
      order: orderResult.rows[0],
      items: itemsResult.rows,
      payments: paymentResult.rows,
    });
  } catch (error) {
    console.error("Get owner order details error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order details.",
    });
  }
};
const updateOwnerOrderStatus = async (req, res) => {
  const { orderId } = req.params;
  const { orderStatus } = req.body;

  const allowedTransitions = {
    placed: ["confirmed", "cancelled"],
    confirmed: ["preparing", "cancelled"],
    preparing: ["ready"],
    ready: ["completed"],
    completed: [],
    cancelled: [],
  };

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const orderResult = await client.query(
      `SELECT order_id, order_status
       FROM orders
       WHERE order_id = $1 AND restaurant_id = $2
       FOR UPDATE`,
      [orderId, req.restaurantId],
    );

    if (orderResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const currentStatus = orderResult.rows[0].order_status;

    if (
      !Object.prototype.hasOwnProperty.call(
        allowedTransitions,
        currentStatus,
      ) ||
      !allowedTransitions[currentStatus].includes(orderStatus)
    ) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: `Cannot change order status from ${currentStatus} to ${orderStatus}.`,
      });
    }

    const updateResult = await client.query(
      `UPDATE orders
       SET order_status = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE order_id = $2
       RETURNING order_id, order_status, updated_at`,
      [orderStatus, orderId],
    );

    await client.query("COMMIT");

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order: updateResult.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Update owner order status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update order status.",
    });
  } finally {
    client.release();
  }
};
const getOwnerSalesSummary = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        COUNT(DISTINCT o.order_id) AS total_orders,

        COUNT(DISTINCT CASE
          WHEN p.payment_status = 'successful'
          THEN o.order_id
        END) AS successful_orders,

        COALESCE(SUM(CASE
          WHEN p.payment_status = 'successful'
          THEN p.amount
          ELSE 0
        END), 0) AS total_revenue,

        COUNT(DISTINCT CASE
          WHEN p.payment_status = 'pending'
          THEN p.payment_id
        END) AS pending_payments,

        COUNT(DISTINCT CASE
          WHEN p.payment_status = 'failed'
          THEN p.payment_id
        END) AS failed_payments

      FROM orders o
      LEFT JOIN payments p ON o.order_id = p.order_id
      WHERE o.restaurant_id = $1`,
      [req.restaurantId],
    );

    return res.status(200).json({
      success: true,
      summary: result.rows[0],
    });
  } catch (error) {
    console.error("Owner sales summary error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch sales summary.",
    });
  }
};
const getOwnerPaymentReport = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        p.payment_method,
        p.payment_status,
        COUNT(p.payment_id) AS total_transactions,
        COALESCE(SUM(p.amount), 0) AS total_amount

      FROM payments p
      INNER JOIN orders o ON p.order_id = o.order_id
      WHERE o.restaurant_id = $1
      GROUP BY p.payment_method, p.payment_status
      ORDER BY p.payment_method, p.payment_status`,
      [req.restaurantId],
    );

    return res.status(200).json({
      success: true,
      payments: result.rows,
    });
  } catch (error) {
    console.error("Owner payment report error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch payment report.",
    });
  }
};
const getOwnerDailySales = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        DATE(o.created_at) AS sale_date,
        COUNT(DISTINCT o.order_id) AS total_orders,
        COALESCE(SUM(p.amount), 0) AS total_revenue

      FROM orders o
      INNER JOIN payments p ON o.order_id = p.order_id
      WHERE o.restaurant_id = $1
        AND p.payment_status = 'successful'
      GROUP BY DATE(o.created_at)
      ORDER BY sale_date DESC`,
      [req.restaurantId],
    );

    return res.status(200).json({
      success: true,
      dailySales: result.rows,
    });
  } catch (error) {
    console.error("Owner daily sales error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch daily sales.",
    });
  }
};
const getOwnerMonthlySales = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        TO_CHAR(DATE_TRUNC('month', o.created_at), 'YYYY-MM') AS sale_month,
        COUNT(DISTINCT o.order_id) AS total_orders,
        COALESCE(SUM(p.amount), 0) AS total_revenue

      FROM orders o
      INNER JOIN payments p ON o.order_id = p.order_id
      WHERE o.restaurant_id = $1
        AND p.payment_status = 'successful'
      GROUP BY DATE_TRUNC('month', o.created_at)
      ORDER BY DATE_TRUNC('month', o.created_at) DESC`,
      [req.restaurantId],
    );

    return res.status(200).json({
      success: true,
      monthlySales: result.rows,
    });
  } catch (error) {
    console.error("Owner monthly sales error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch monthly sales.",
    });
  }
};
const getMyRestaurants = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        r.restaurant_id,
        r.restaurant_name
       FROM restaurant_owners ro
       INNER JOIN restaurants r
         ON ro.restaurant_id = r.restaurant_id
       WHERE ro.user_id = $1
       ORDER BY r.restaurant_id`,
      [req.user.userId],
    );

    return res.status(200).json({
      success: true,
      count: result.rows.length,
      restaurants: result.rows,
    });
  } catch (error) {
    console.error("Get owner restaurants error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch assigned restaurants.",
    });
  }
};
module.exports = {
  getOwnerDashboard,
  getOwnerProducts,
  addOwnerProduct,
  updateOwnerProduct,
  updateOwnerProductAvailability,
  deleteOwnerProduct,
  getOwnerOrders,
  getOwnerOrderDetails,
  updateOwnerOrderStatus,
  getOwnerSalesSummary,
  getOwnerPaymentReport,
  getOwnerDailySales,
  getOwnerMonthlySales,
  getMyRestaurants,
};
