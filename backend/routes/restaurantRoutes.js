const express = require("express");

const router = express.Router();

const {
  getAllRestaurants,
  getRestaurantsByPincode,
  searchRestaurantsUnified,
  getRestaurantsByCategory,
  getRestaurantById,
} = require("../controllers/restaurantController");

router.get("/", getAllRestaurants);
router.get("/pincode/:pincode", getRestaurantsByPincode);
router.get("/unified-search", searchRestaurantsUnified);
router.get("/category/:categoryId", getRestaurantsByCategory);
router.get("/:restaurantId", getRestaurantById);
module.exports = router;
