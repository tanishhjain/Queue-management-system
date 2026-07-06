const Queue = require("../models/Queue");
const Token = require("../models/Token");

const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const dayKey = (date) => startOfDay(date).toISOString().slice(0, 10);

const averageMinutes = (tokens, fromField, toField) => {
  const durations = tokens
    .filter((t) => t[fromField] && t[toField])
    .map((t) => (new Date(t[toField]) - new Date(t[fromField])) / 60000);
  if (!durations.length) return 0;
  const sum = durations.reduce((acc, val) => acc + val, 0);
  return Math.round((sum / durations.length) * 10) / 10;
};

// GET /api/dashboard/analytics
exports.getAnalytics = async (req, res) => {
  try {
    const queues = await Queue.find({ manager: req.manager._id }).lean();
    const queueIds = queues.map((q) => q._id);

    if (!queueIds.length) {
      return res.json({
        overview: {
          totalQueues: 0,
          activeQueues: 0,
          totalWaiting: 0,
          servingNow: 0,
          tokensServedToday: 0,
          tokensCancelledToday: 0,
          averageWaitTimeMinutes: 0,
        },
        perQueueStats: [],
        dailyTrend: [],
        waitTimeByQueue: [],
      });
    }

    const today = startOfDay(new Date());
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    // Pull the working set once and slice it in memory — cheap at assignment scale
    // and keeps the analytics logic in plain, readable JS instead of a large
    // aggregation pipeline.
    const recentTokens = await Token.find({
      queue: { $in: queueIds },
      createdAt: { $gte: sevenDaysAgo },
    }).lean();

    const allWaiting = await Token.find({ queue: { $in: queueIds }, status: "waiting" }).lean();
    const allServing = await Token.find({ queue: { $in: queueIds }, status: "serving" }).lean();

    const servedToday = recentTokens.filter(
      (t) => t.status === "served" && t.completedAt && new Date(t.completedAt) >= today
    );
    const cancelledToday = recentTokens.filter(
      (t) => t.status === "cancelled" && t.completedAt && new Date(t.completedAt) >= today
    );

    const tokensWithWaitTime = recentTokens.filter((t) => t.calledAt);
    const overview = {
      totalQueues: queues.length,
      activeQueues: queues.filter((q) => q.isActive).length,
      totalWaiting: allWaiting.length,
      servingNow: allServing.length,
      tokensServedToday: servedToday.length,
      tokensCancelledToday: cancelledToday.length,
      averageWaitTimeMinutes: averageMinutes(tokensWithWaitTime, "createdAt", "calledAt"),
    };

    const perQueueStats = queues.map((queue) => {
      const queueTokens = recentTokens.filter((t) => String(t.queue) === String(queue._id));
      const queueWaitTimes = queueTokens.filter((t) => t.calledAt);
      const queueServedToday = queueTokens.filter(
        (t) => t.status === "served" && t.completedAt && new Date(t.completedAt) >= today
      );
      return {
        queueId: queue._id,
        name: queue.name,
        waitingCount: allWaiting.filter((t) => String(t.queue) === String(queue._id)).length,
        avgWaitTimeMinutes: averageMinutes(queueWaitTimes, "createdAt", "calledAt"),
        servedToday: queueServedToday.length,
      };
    });

    // Build a 7-day trend of tokens added vs. served vs. cancelled, per day.
    const dailyMap = {};
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      dailyMap[dayKey(d)] = { date: dayKey(d), added: 0, served: 0, cancelled: 0 };
    }
    recentTokens.forEach((t) => {
      const addedKey = dayKey(t.createdAt);
      if (dailyMap[addedKey]) dailyMap[addedKey].added += 1;
      if (t.status === "served" && t.completedAt) {
        const key = dayKey(t.completedAt);
        if (dailyMap[key]) dailyMap[key].served += 1;
      }
      if (t.status === "cancelled" && t.completedAt) {
        const key = dayKey(t.completedAt);
        if (dailyMap[key]) dailyMap[key].cancelled += 1;
      }
    });

    res.json({
      overview,
      perQueueStats,
      dailyTrend: Object.values(dailyMap),
      waitTimeByQueue: perQueueStats.map((q) => ({ name: q.name, avgWaitTimeMinutes: q.avgWaitTimeMinutes })),
    });
  } catch (err) {
    res.status(500).json({ message: "Could not compute analytics", error: err.message });
  }
};
