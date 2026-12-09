const express = require("express");
const router = express.Router();

const { getProductsByRestaurant } = require("../controllers/productController");

router.get("/restaurant/:restaurantId", getProductsByRestaurant);

module.exports = router;
