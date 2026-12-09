const pool = require("../config/db");

// Create payment record
const createPayment = async (req, res) => {
  const { orderId, paymentMethod, paymentStatus } = req.body;
  const userId = req.user.userId;

  const allowedMethods = ["cash", "upi", "card", "simulated"];
  const allowedStatuses = ["pending", "successful", "failed", "refunded"];

  if (!orderId || !allowedMethods.includes(paymentMethod)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order or payment method.",
    });
  }

  if (!allowedStatuses.includes(paymentStatus)) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment status.",
    });
  }

  try {
    // Verify that the order belongs to the logged-in user
    const orderResult = await pool.query(
      `SELECT order_id, total_amount
       FROM orders
       WHERE order_id = $1 AND user_id = $2`,
      [orderId, userId],
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const order = orderResult.rows[0];

    // Prevent duplicate payment records
    const existingPayment = await pool.query(
      `SELECT payment_id
       FROM payments
       WHERE order_id = $1`,
      [orderId],
    );

    if (existingPayment.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Payment already exists for this order.",
      });
    }

    const transactionReference =
      paymentMethod === "simulated" && paymentStatus === "successful"
        ? `SIM-${Date.now()}`
        : null;

    const result = await pool.query(
      `INSERT INTO payments
       (order_id, payment_method, payment_status, amount,
        transaction_reference, paid_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        orderId,
        paymentMethod,
        paymentStatus,
        order.total_amount,
        transactionReference,
        paymentStatus === "successful" ? new Date() : null,
      ],
    );

    res.status(201).json({
      success: true,
      message: "Payment record created successfully.",
      payment: result.rows[0],
    });
  } catch (error) {
    console.error("Payment error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create payment record.",
    });
  }
};

module.exports = { createPayment };
