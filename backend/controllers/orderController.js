const pool = require("../config/db");
const crypto = require("crypto");

const createOrder = async (req, res) => {
  const client = await pool.connect();

  try {
    const userId = req.user.userId;
    const { restaurantId, items, pickupTime } = req.body;

    // Validate request
    if (
      !restaurantId ||
      !Array.isArray(items) ||
      items.length === 0 ||
      !pickupTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Restaurant, items and pickup time are required.",
      });
    }

    const restaurantIdNum = Number(restaurantId);

    if (!Number.isInteger(restaurantIdNum) || restaurantIdNum <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid restaurant ID.",
      });
    }

    // Validate product IDs and quantities
    const quantities = new Map();

    for (const item of items) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID or quantity.",
        });
      }

      quantities.set(productId, (quantities.get(productId) || 0) + quantity);
    }

    const productIds = [...quantities.keys()];

    // Validate pickup time format
    if (
      typeof pickupTime !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(pickupTime) ||
      Number.isNaN(Date.parse(pickupTime))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pickup time.",
      });
    }

    await client.query("BEGIN");

    // Fetch actual product prices from database
    const productResult = await client.query(
      `SELECT product_id, restaurant_id, product_name, price
       FROM products
       WHERE product_id = ANY($1::int[])
       AND restaurant_id = $2
       AND is_available = TRUE`,
      [productIds, restaurantIdNum],
    );

    if (productResult.rows.length !== productIds.length) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        success: false,
        message: "Some products are unavailable or invalid.",
      });
    }

    // Calculate total using database prices
    const orderItems = productResult.rows.map((product) => {
      const quantity = quantities.get(product.product_id);
      const unitPrice = Number(product.price);
      const subtotal = unitPrice * quantity;

      return {
        product_id: product.product_id,
        product_name: product.product_name,
        quantity,
        unit_price: unitPrice,
        subtotal,
      };
    });

    const totalAmount = orderItems.reduce(
      (total, item) => total + item.subtotal,
      0,
    );

    // Generate order number and pickup code
    const orderNumber =
      "BH" + Date.now() + crypto.randomBytes(3).toString("hex").toUpperCase();

    const pickupCode = crypto.randomInt(100000, 1000000).toString();

    // Insert order
    const orderResult = await client.query(
      `INSERT INTO orders
       (user_id, restaurant_id, order_number, total_amount,
        order_status, pickup_time, pickup_code)
       VALUES ($1, $2, $3, $4, 'placed', $5, $6)
       RETURNING order_id, order_number, total_amount,
                 order_status, pickup_time, pickup_code`,
      [
        userId,
        restaurantIdNum,
        orderNumber,
        totalAmount,
        pickupTime,
        pickupCode,
      ],
    );

    const order = orderResult.rows[0];

    // Insert individual order items
    for (const item of orderItems) {
      await client.query(
        `INSERT INTO order_items
         (order_id, product_id, product_name, quantity,
          unit_price, subtotal)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          order.order_id,
          item.product_id,
          item.product_name,
          item.quantity,
          item.unit_price,
          item.subtotal,
        ],
      );
    }

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order,
      items: orderItems,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Create order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to place order.",
    });
  } finally {
    client.release();
  }
};

const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await pool.query(
      `SELECT
          o.order_id,
          o.order_number,
          o.total_amount,
          o.order_status,
          o.pickup_time,
          o.pickup_code,
          o.created_at,
          r.restaurant_name,
          p.payment_method,
          p.payment_status,
          p.amount AS payment_amount
       FROM orders o
       JOIN restaurants r
         ON o.restaurant_id = r.restaurant_id
       LEFT JOIN payments p
         ON o.order_id = p.order_id
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC`,
      [userId],
    );

    res.status(200).json({
      success: true,
      count: result.rows.length,
      orders: result.rows,
    });
  } catch (error) {
    console.error("Get order history error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch order history.",
    });
  }
};

const getOrderDetails = async (req, res) => {
  try {
    const userId = req.user.userId;
    const orderId = Number(req.params.orderId);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const orderResult = await pool.query(
      `SELECT
          o.order_id,
          o.order_number,
          o.total_amount,
          o.order_status,
          o.pickup_time,
          o.pickup_code,
          o.created_at,
          r.restaurant_name,
          p.payment_method,
          p.payment_status,
          p.amount AS payment_amount,
          p.transaction_reference,
          p.paid_at
       FROM orders o
       JOIN restaurants r
         ON o.restaurant_id = r.restaurant_id
       LEFT JOIN payments p
         ON o.order_id = p.order_id
       WHERE o.order_id = $1
         AND o.user_id = $2`,
      [orderId, userId],
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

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

    res.status(200).json({
      success: true,
      order: orderResult.rows[0],
      items: itemsResult.rows,
    });
  } catch (error) {
    console.error("Get order details error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch order details.",
    });
  }
};

module.exports = { createOrder, getMyOrders, getOrderDetails };
