import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios.js";
import Navbar from "../components/Navbar.jsx";
import TokenCard from "../components/TokenCard.jsx";

export default function QueueDetail() {
  const { id } = useParams();
  const [queue, setQueue] = useState(null);
  const [tokens, setTokens] = useState([]);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [actionPending, setActionPending] = useState(false);

  const [form, setForm] = useState({ personName: "", phone: "", note: "" });
  const [isAdding, setIsAdding] = useState(false);

  const load = useCallback(async () => {
    try {
      const [queueRes, tokensRes] = await Promise.all([
        api.get(`/queues/${id}`),
        api.get(`/queues/${id}/tokens`),
      ]);
      setQueue(queueRes.data.queue);
      setTokens(tokensRes.data.tokens);
      setHistory(tokensRes.data.history);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load this queue.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const waiting = tokens.filter((t) => t.status === "waiting").sort((a, b) => a.position - b.position);
  const serving = tokens.find((t) => t.status === "serving") || null;

  const handleAddToken = async (e) => {
    e.preventDefault();
    if (!form.personName.trim()) return;
    setIsAdding(true);
    setError("");
    try {
      await api.post(`/queues/${id}/tokens`, form);
      setForm({ personName: "", phone: "", note: "" });
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add token.");
    } finally {
      setIsAdding(false);
    }
  };

  const runAction = async (fn) => {
    setActionPending(true);
    setError("");
    try {
      await fn();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "That action could not be completed.");
    } finally {
      setActionPending(false);
      setBusyId(null);
    }
  };

  const handleServeNext = () => runAction(() => api.patch(`/queues/${id}/serve-next`));
  const handleComplete = (tokenId) =>
    runAction(() => api.patch(`/tokens/${tokenId}/complete`));
  const handleCancelServing = (tokenId) =>
    runAction(() => api.patch(`/tokens/${tokenId}/cancel`));

  const handleMoveUp = (tokenId) => {
    setBusyId(tokenId);
    runAction(() => api.patch(`/tokens/${tokenId}/move-up`));
  };
  const handleMoveDown = (tokenId) => {
    setBusyId(tokenId);
    runAction(() => api.patch(`/tokens/${tokenId}/move-down`));
  };
  const handleCancelWaiting = (tokenId) => {
    setBusyId(tokenId);
    runAction(() => api.patch(`/tokens/${tokenId}/cancel`));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <p className="px-6 py-10 text-sm text-muted">Loading queue…</p>
      </div>
    );
  }

  if (!queue) {
    return (
      <div className="min-h-screen bg-paper">
        <Navbar />
        <p className="px-6 py-10 text-sm text-danger">{error || "Queue not found."}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <Link to="/queues" className="mb-4 inline-block text-sm font-semibold text-muted hover:text-ink">
          ← All queues
        </Link>

        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">{queue.name}</h1>
          <span className="text-sm text-muted">{waiting.length} waiting</span>
        </div>

        {error && (
          <p className="mb-6 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-danger">{error}</p>
        )}

        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr]">
          {/* Now serving panel */}
          <div className="rounded-card bg-panel p-6 text-white">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/50">
              Now serving
            </p>
            {serving ? (
              <>
                <p className="mb-1 font-mono text-5xl font-bold text-amber">
                  #{String(serving.tokenNumber).padStart(3, "0")}
                </p>
                <p className="mb-6 text-sm text-white/70">{serving.personName}</p>
                <div className="flex gap-3">
                  <button
                    className="btn-primary bg-success hover:bg-green-600"
                    onClick={() => handleComplete(serving._id)}
                    disabled={actionPending}
                  >
                    Mark as served
                  </button>
                  <button
                    className="btn-secondary !border-white/20 !bg-transparent !text-white hover:!bg-white/10"
                    onClick={() => handleCancelServing(serving._id)}
                    disabled={actionPending}
                  >
                    Cancel
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="mb-6 text-sm text-white/60">No one is being served right now.</p>
                <button
                  className="btn-primary"
                  onClick={handleServeNext}
                  disabled={actionPending || waiting.length === 0}
                >
                  {waiting.length === 0 ? "Queue is empty" : "Serve next token"}
                </button>
              </>
            )}
          </div>

          {/* Add token form */}
          <form onSubmit={handleAddToken} className="card flex flex-col gap-3">
            <p className="label mb-0">Add a new token</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                className="input"
                placeholder="Person name *"
                value={form.personName}
                onChange={(e) => setForm({ ...form, personName: e.target.value })}
                required
              />
              <input
                className="input"
                placeholder="Phone (optional)"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <input
              className="input"
              placeholder="Note (optional) — e.g. reason for visit"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
            <button type="submit" className="btn-primary self-start" disabled={isAdding}>
              {isAdding ? "Adding…" : "Add to queue"}
            </button>
          </form>
        </div>

        {/* Waiting list */}
        <div className="card mb-8">
          <p className="label mb-2">Waiting list</p>
          {waiting.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">No one is waiting right now.</p>
          ) : (
            <div>
              {waiting.map((token, index) => (
                <TokenCard
                  key={token._id}
                  token={token}
                  rank={index + 1}
                  isFirst={index === 0}
                  isLast={index === waiting.length - 1}
                  busy={actionPending && busyId === token._id}
                  onMoveUp={() => handleMoveUp(token._id)}
                  onMoveDown={() => handleMoveDown(token._id)}
                  onCancel={() => handleCancelWaiting(token._id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Recent history */}
        {history.length > 0 && (
          <div className="card">
            <p className="label mb-3">Recent activity</p>
            <div className="flex flex-col divide-y divide-line">
              {history.slice(0, 8).map((token) => (
                <div key={token._id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-ink">
                    #{String(token.tokenNumber).padStart(3, "0")} · {token.personName}
                  </span>
                  <span
                    className={`text-xs font-semibold uppercase ${
                      token.status === "served" ? "text-success" : "text-danger"
                    }`}
                  >
                    {token.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
