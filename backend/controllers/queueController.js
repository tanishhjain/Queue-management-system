const Queue = require("../models/Queue");
const Token = require("../models/Token");

// POST /api/queues
exports.createQueue = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Queue name is required" });
    }

    const queue = await Queue.create({ name: name.trim(), manager: req.manager._id });
    res.status(201).json({ queue });
  } catch (err) {
    res.status(500).json({ message: "Could not create queue", error: err.message });
  }
};

// GET /api/queues
// Returns every queue owned by the manager along with live counts, so the
// list page doesn't need a second round trip per queue.
exports.getQueues = async (req, res) => {
  try {
    const queues = await Queue.find({ manager: req.manager._id }).sort({ createdAt: -1 }).lean();

    const withCounts = await Promise.all(
      queues.map(async (queue) => {
        const [waitingCount, servingToken] = await Promise.all([
          Token.countDocuments({ queue: queue._id, status: "waiting" }),
          Token.findOne({ queue: queue._id, status: "serving" }).lean(),
        ]);
        return { ...queue, waitingCount, nowServing: servingToken || null };
      })
    );

    res.json({ queues: withCounts });
  } catch (err) {
    res.status(500).json({ message: "Could not fetch queues", error: err.message });
  }
};

// GET /api/queues/:id
exports.getQueueById = async (req, res) => {
  try {
    const queue = await Queue.findOne({ _id: req.params.id, manager: req.manager._id });
    if (!queue) {
      return res.status(404).json({ message: "Queue not found" });
    }
    res.json({ queue });
  } catch (err) {
    res.status(500).json({ message: "Could not fetch queue", error: err.message });
  }
};

// PATCH /api/queues/:id
exports.updateQueue = async (req, res) => {
  try {
    const { name, isActive } = req.body;
    const queue = await Queue.findOne({ _id: req.params.id, manager: req.manager._id });
    if (!queue) {
      return res.status(404).json({ message: "Queue not found" });
    }

    if (typeof name === "string" && name.trim()) queue.name = name.trim();
    if (typeof isActive === "boolean") queue.isActive = isActive;

    await queue.save();
    res.json({ queue });
  } catch (err) {
    res.status(500).json({ message: "Could not update queue", error: err.message });
  }
};

// DELETE /api/queues/:id
exports.deleteQueue = async (req, res) => {
  try {
    const queue = await Queue.findOneAndDelete({ _id: req.params.id, manager: req.manager._id });
    if (!queue) {
      return res.status(404).json({ message: "Queue not found" });
    }
    await Token.deleteMany({ queue: queue._id });
    res.json({ message: "Queue deleted" });
  } catch (err) {
    res.status(500).json({ message: "Could not delete queue", error: err.message });
  }
};
