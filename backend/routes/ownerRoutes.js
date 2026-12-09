const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const ownerMiddleware = require("../middleware/ownerMiddleware");
const checkRestaurantOwnership = require("../middleware/checkRestaurantOwnership");

const {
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
} = require("../controllers/ownerController");

// Owner dashboard
router.get(
  "/restaurants/:restaurantId/dashboard",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  getOwnerDashboard,
);

// View restaurant products
router.get(
  "/restaurants/:restaurantId/products",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  getOwnerProducts,
);

// Add product
router.post(
  "/restaurants/:restaurantId/products",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  addOwnerProduct,
);

// Update product details
router.put(
  "/restaurants/:restaurantId/products/:productId",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  updateOwnerProduct,
);

// Update product availability
router.patch(
  "/restaurants/:restaurantId/products/:productId/availability",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  updateOwnerProductAvailability,
);

// Remove product from menu
router.delete(
  "/restaurants/:restaurantId/products/:productId",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  deleteOwnerProduct,
);

// View restaurant orders
router.get(
  "/restaurants/:restaurantId/orders",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  getOwnerOrders,
);

// View individual order details
router.get(
  "/restaurants/:restaurantId/orders/:orderId",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  getOwnerOrderDetails,
);
router.patch(
  "/restaurants/:restaurantId/orders/:orderId/status",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  updateOwnerOrderStatus,
);
router.get(
  "/restaurants/:restaurantId/reports/summary",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  getOwnerSalesSummary,
);
router.get(
  "/restaurants/:restaurantId/reports/payments",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  getOwnerPaymentReport,
);
router.get(
  "/restaurants/:restaurantId/reports/daily",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  getOwnerDailySales,
);
router.get(
  "/restaurants/:restaurantId/reports/monthly",
  authMiddleware,
  ownerMiddleware,
  checkRestaurantOwnership,
  getOwnerMonthlySales,
);
router.get(
  "/my-restaurants",
  authMiddleware,
  ownerMiddleware,
  getMyRestaurants,
);

module.exports = router;
