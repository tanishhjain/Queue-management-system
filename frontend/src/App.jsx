import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import QueueList from "./pages/QueueList.jsx";
import QueueDetail from "./pages/QueueDetail.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/queues" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/queues"
        element={
          <ProtectedRoute>
            <QueueList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/queues/:id"
        element={
          <ProtectedRoute>
            <QueueDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/queues" replace />} />
    </Routes>
  );
}
