const express = require("express");
const router = express.Router();

const {
    addItem,
    getAllItems,
    getMyItems
} = require("../controllers/itemController");

const protect = require("../middleware/authMiddleware");

// Get all available items (public)
router.get("/", getAllItems);

// Get items listed by the logged-in user (protected)
router.get("/my-items", protect, getMyItems);

// Add a new item (protected)
router.post("/", protect, addItem);

module.exports = router;