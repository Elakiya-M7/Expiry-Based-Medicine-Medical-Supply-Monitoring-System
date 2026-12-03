import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import DashboardPage from "./pages/DashboardPage";
import ModulePage from "./pages/ModulePage";
import MedicinePage from "./pages/MedicinePage";

import ProtectedRoute from "./Components/ProtectedRoute";

function App() {
  const homePath = localStorage.getItem("medicine_token") ? "/dashboard" : "/login";

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/medicines" element={<MedicinePage />} />
        <Route
          path="/stock-movement"
          element={
            <ModulePage
              title="Stock Movement"
              description="This is where incoming and outgoing medicine stock will be recorded."
            />
          }
        />
        <Route
          path="/reports"
          element={
            <ModulePage
              title="Reports"
              description="This is where expiry, low-stock and stock movement reports will be shown."
            />
          }
        />
        <Route path="/admin" element={<Navigate to="/dashboard" replace />} />
      </Route>

      {/* Default Route */}
      <Route path="/" element={<Navigate to={homePath} replace />} />

      {/* Unknown Route */}
      <Route path="*" element={<Navigate to={homePath} replace />} />
    </Routes>
  );
}

export default App;