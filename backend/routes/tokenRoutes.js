const express = require("express");
const {
  moveUp,
  moveDown,
  completeToken,
  cancelToken,
} = require("../controllers/tokenController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.patch("/:id/move-up", moveUp);
router.patch("/:id/move-down", moveDown);
router.patch("/:id/complete", completeToken);
router.patch("/:id/cancel", cancelToken);

module.exports = router;
