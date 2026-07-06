import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";
import Navbar from "../components/Navbar.jsx";

export default function QueueList() {
  const [queues, setQueues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");

  const loadQueues = async () => {
    setIsLoading(true);
    try {
      const { data } = await api.get("/queues");
      setQueues(data.queues);
    } catch (err) {
      setError("Could not load your queues. Try refreshing the page.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadQueues();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setIsCreating(true);
    setError("");
    try {
      await api.post("/queues", { name: newName.trim() });
      setNewName("");
      await loadQueues();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create the queue.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">Your queues</h1>
            <p className="mt-1 text-sm text-muted">Create a queue and start issuing tokens</p>
          </div>
        </div>

        <form onSubmit={handleCreate} className="card mb-8 flex items-end gap-3">
          <div className="flex-1">
            <label className="label" htmlFor="queue-name">
              New queue name
            </label>
            <input
              id="queue-name"
              className="input"
              placeholder="e.g. General Consultation, Billing Counter 2"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary" disabled={isCreating || !newName.trim()}>
            {isCreating ? "Creating…" : "Create queue"}
          </button>
        </form>

        {error && (
          <p className="mb-6 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-danger">{error}</p>
        )}

        {isLoading ? (
          <p className="text-sm text-muted">Loading queues…</p>
        ) : queues.length === 0 ? (
          <div className="card text-center">
            <p className="text-sm text-muted">
              No queues yet. Create your first queue above to start adding tokens.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {queues.map((queue) => (
              <Link
                key={queue._id}
                to={`/queues/${queue._id}`}
                className="card flex flex-col gap-4 transition-shadow hover:shadow-[0_4px_16px_rgba(20,20,20,0.08)]"
              >
                <div className="flex items-start justify-between">
                  <h2 className="text-lg font-bold text-ink">{queue.name}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      queue.isActive ? "bg-green-50 text-success" : "bg-gray-100 text-muted"
                    }`}
                  >
                    {queue.isActive ? "Active" : "Paused"}
                  </span>
                </div>

                <div className="flex items-center gap-6">
                  <div>
                    <p className="label mb-0.5">Waiting</p>
                    <p className="font-mono text-2xl font-bold text-ink">{queue.waitingCount}</p>
                  </div>
                  <div>
                    <p className="label mb-0.5">Now serving</p>
                    {queue.nowServing ? (
                      <span className="led-badge text-sm">
                        #{String(queue.nowServing.tokenNumber).padStart(3, "0")}
                      </span>
                    ) : (
                      <span className="text-sm text-muted">—</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
