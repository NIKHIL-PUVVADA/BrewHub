const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
  getDashboardStats,
  createRestaurantOwner,
  getAllRestaurants,
  getAllOwners,
} = require("../controllers/adminController");

router.get("/dashboard", authMiddleware, adminMiddleware, getDashboardStats);
router.post("/owners", authMiddleware, adminMiddleware, createRestaurantOwner);
router.get("/restaurants", authMiddleware, adminMiddleware, getAllRestaurants);
router.get("/owners", authMiddleware, adminMiddleware, getAllOwners);

module.exports = router;
