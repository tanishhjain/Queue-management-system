import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import api from "../api/axios.js";
import Navbar from "../components/Navbar.jsx";
import StatCard from "../components/StatCard.jsx";

const formatDay = (isoDate) =>
  new Date(isoDate).toLocaleDateString(undefined, { weekday: "short", day: "numeric" });

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard/analytics")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load analytics."));
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <p className="px-6 py-10 text-sm text-danger">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <p className="px-6 py-10 text-sm text-muted">Loading analytics…</p>
      </div>
    );
  }

  const { overview, perQueueStats, dailyTrend, waitTimeByQueue } = data;
  const trendData = dailyTrend.map((d) => ({ ...d, label: formatDay(d.date) }));

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <h1 className="mb-1 text-2xl font-extrabold tracking-tight text-ink">Dashboard</h1>
        <p className="mb-8 text-sm text-muted">
          Live snapshot across all your queues, plus the last 7 days of activity
        </p>

        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Waiting now" value={overview.totalWaiting} accent />
          <StatCard label="Being served" value={overview.servingNow} />
          <StatCard label="Served today" value={overview.tokensServedToday} />
          <StatCard label="Avg. wait" value={overview.averageWaitTimeMinutes} suffix="min" />
        </div>

        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card">
            <p className="label mb-4">Tokens added vs. served — last 7 days</p>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={trendData} margin={{ left: -20 }}>
                <CartesianGrid stroke="#E7E3D9" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#6B7075" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#6B7075" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 10, border: "1px solid #E7E3D9", fontSize: 13 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="added" name="Added" stroke="#3452E1" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="served" name="Served" stroke="#159B6B" strokeWidth={2.5} dot={false} />
                <Line
                  type="monotone"
                  dataKey="cancelled"
                  name="Cancelled"
                  stroke="#E1483F"
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <p className="label mb-4">Average wait time by queue (minutes)</p>
            {waitTimeByQueue.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted">No data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={waitTimeByQueue} margin={{ left: -20 }}>
                  <CartesianGrid stroke="#E7E3D9" strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#6B7075" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#6B7075" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #E7E3D9", fontSize: 13 }} />
                  <Bar dataKey="avgWaitTimeMinutes" name="Avg wait (min)" fill="#FF9500" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card">
          <p className="label mb-4">Per-queue breakdown</p>
          {perQueueStats.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">Create a queue to see stats here.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-semibold uppercase tracking-wide text-muted">
                  <th className="pb-2">Queue</th>
                  <th className="pb-2">Waiting</th>
                  <th className="pb-2">Avg. wait (min)</th>
                  <th className="pb-2">Served today</th>
                </tr>
              </thead>
              <tbody>
                {perQueueStats.map((q) => (
                  <tr key={q.queueId} className="border-b border-line last:border-b-0">
                    <td className="py-2.5 font-semibold text-ink">{q.name}</td>
                    <td className="py-2.5 font-mono">{q.waitingCount}</td>
                    <td className="py-2.5 font-mono">{q.avgWaitTimeMinutes}</td>
                    <td className="py-2.5 font-mono">{q.servedToday}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
