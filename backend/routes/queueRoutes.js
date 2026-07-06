const express = require("express");
const {
  createQueue,
  getQueues,
  getQueueById,
  updateQueue,
  deleteQueue,
} = require("../controllers/queueController");
const { getTokens, addToken, serveNext } = require("../controllers/tokenController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.route("/").get(getQueues).post(createQueue);
router.route("/:id").get(getQueueById).patch(updateQueue).delete(deleteQueue);

router.get("/:queueId/tokens", getTokens);
router.post("/:queueId/tokens", addToken);
router.patch("/:queueId/serve-next", serveNext);

module.exports = router;
