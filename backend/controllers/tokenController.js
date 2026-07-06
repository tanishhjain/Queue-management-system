const Queue = require("../models/Queue");
const Token = require("../models/Token");

// Confirms the queue exists and belongs to the logged-in manager.
// Every token action is scoped through this so managers can never touch
// tokens that belong to someone else's queue.
const getOwnedQueue = async (queueId, managerId) =>
  Queue.findOne({ _id: queueId, manager: managerId });

// GET /api/queues/:queueId/tokens
// Returns waiting/serving tokens (the live queue) and, separately, today's
// completed/cancelled history for context.
exports.getTokens = async (req, res) => {
  try {
    const queue = await getOwnedQueue(req.params.queueId, req.manager._id);
    if (!queue) return res.status(404).json({ message: "Queue not found" });

    const [active, history] = await Promise.all([
      Token.find({ queue: queue._id, status: { $in: ["waiting", "serving"] } }).sort({
        status: 1, // "serving" sorts before "waiting" alphabetically, surfacing it first
        position: 1,
      }),
      Token.find({ queue: queue._id, status: { $in: ["served", "cancelled"] } })
        .sort({ updatedAt: -1 })
        .limit(25),
    ]);

    res.json({ tokens: active, history });
  } catch (err) {
    res.status(500).json({ message: "Could not fetch tokens", error: err.message });
  }
};

// POST /api/queues/:queueId/tokens
exports.addToken = async (req, res) => {
  try {
    const { personName, phone, note } = req.body;
    if (!personName || !personName.trim()) {
      return res.status(400).json({ message: "Person name is required" });
    }

    const queue = await getOwnedQueue(req.params.queueId, req.manager._id);
    if (!queue) return res.status(404).json({ message: "Queue not found" });

    const lastInLine = await Token.findOne({ queue: queue._id, status: "waiting" }).sort({
      position: -1,
    });
    const nextPosition = lastInLine ? lastInLine.position + 1 : 1;

    queue.lastTokenNumber += 1;
    await queue.save();

    const token = await Token.create({
      queue: queue._id,
      tokenNumber: queue.lastTokenNumber,
      personName: personName.trim(),
      phone: (phone || "").trim(),
      note: (note || "").trim(),
      position: nextPosition,
      status: "waiting",
    });

    res.status(201).json({ token });
  } catch (err) {
    res.status(500).json({ message: "Could not add token", error: err.message });
  }
};

// PATCH /api/tokens/:id/move-up
// Swaps this token's position with the waiting token directly ahead of it.
exports.moveUp = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);
    if (!token) return res.status(404).json({ message: "Token not found" });

    const queue = await getOwnedQueue(token.queue, req.manager._id);
    if (!queue) return res.status(404).json({ message: "Queue not found" });
    if (token.status !== "waiting") {
      return res.status(400).json({ message: "Only waiting tokens can be reordered" });
    }

    const above = await Token.findOne({
      queue: token.queue,
      status: "waiting",
      position: { $lt: token.position },
    }).sort({ position: -1 });

    if (!above) {
      return res.status(400).json({ message: "Token is already at the front of the queue" });
    }

    const tempPosition = token.position;
    token.position = above.position;
    above.position = tempPosition;

    await Promise.all([token.save(), above.save()]);
    res.json({ message: "Token moved up" });
  } catch (err) {
    res.status(500).json({ message: "Could not move token", error: err.message });
  }
};

// PATCH /api/tokens/:id/move-down
exports.moveDown = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);
    if (!token) return res.status(404).json({ message: "Token not found" });

    const queue = await getOwnedQueue(token.queue, req.manager._id);
    if (!queue) return res.status(404).json({ message: "Queue not found" });
    if (token.status !== "waiting") {
      return res.status(400).json({ message: "Only waiting tokens can be reordered" });
    }

    const below = await Token.findOne({
      queue: token.queue,
      status: "waiting",
      position: { $gt: token.position },
    }).sort({ position: 1 });

    if (!below) {
      return res.status(400).json({ message: "Token is already at the back of the queue" });
    }

    const tempPosition = token.position;
    token.position = below.position;
    below.position = tempPosition;

    await Promise.all([token.save(), below.save()]);
    res.json({ message: "Token moved down" });
  } catch (err) {
    res.status(500).json({ message: "Could not move token", error: err.message });
  }
};

// PATCH /api/queues/:queueId/serve-next
// Pulls the token at the front of the waiting line into "serving".
exports.serveNext = async (req, res) => {
  try {
    const queue = await getOwnedQueue(req.params.queueId, req.manager._id);
    if (!queue) return res.status(404).json({ message: "Queue not found" });

    const alreadyServing = await Token.findOne({ queue: queue._id, status: "serving" });
    if (alreadyServing) {
      return res.status(409).json({
        message: `${alreadyServing.personName} is already being served. Complete or cancel that token first.`,
      });
    }

    const next = await Token.findOne({ queue: queue._id, status: "waiting" }).sort({
      position: 1,
    });
    if (!next) {
      return res.status(400).json({ message: "No one is waiting in this queue" });
    }

    next.status = "serving";
    next.calledAt = new Date();
    await next.save();

    res.json({ token: next });
  } catch (err) {
    res.status(500).json({ message: "Could not assign next token", error: err.message });
  }
};

// PATCH /api/tokens/:id/complete
// Marks the currently-serving token as served/done.
exports.completeToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);
    if (!token) return res.status(404).json({ message: "Token not found" });

    const queue = await getOwnedQueue(token.queue, req.manager._id);
    if (!queue) return res.status(404).json({ message: "Queue not found" });
    if (token.status !== "serving") {
      return res.status(400).json({ message: "Only a token currently being served can be completed" });
    }

    token.status = "served";
    token.completedAt = new Date();
    await token.save();

    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: "Could not complete token", error: err.message });
  }
};

// PATCH /api/tokens/:id/cancel
exports.cancelToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);
    if (!token) return res.status(404).json({ message: "Token not found" });

    const queue = await getOwnedQueue(token.queue, req.manager._id);
    if (!queue) return res.status(404).json({ message: "Queue not found" });
    if (!["waiting", "serving"].includes(token.status)) {
      return res.status(400).json({ message: "This token cannot be cancelled" });
    }

    token.status = "cancelled";
    token.completedAt = new Date();
    await token.save();

    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: "Could not cancel token", error: err.message });
  }
};
