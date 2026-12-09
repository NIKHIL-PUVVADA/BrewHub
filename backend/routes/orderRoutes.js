const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrderDetails,
} = require("../controllers/orderController");

const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, createOrder);

router.get("/my-orders", authMiddleware, getMyOrders);

router.get("/:orderId", authMiddleware, getOrderDetails);

module.exports = router;
