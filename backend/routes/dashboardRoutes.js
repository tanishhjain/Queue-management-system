const express = require("express");
const { getAnalytics } = require("../controllers/dashboardController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/analytics", protect, getAnalytics);

module.exports = router;
