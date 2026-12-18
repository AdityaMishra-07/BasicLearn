// All Routes
import { Route, Routes, Navigate } from "react-router-dom";

// import all pages
import HomePage from "../pages/HomePage";
import UserPage from "../pages/UserPage";
import AdminRegisterPage from "../pages/AdminRegisterPage";
import AdminLoginPage from "../pages/AdminLoginPage";
import AdminDashboardPage from "../pages/AdminDashboardPage";
import ProtectedRoute from "./ProtectedRoute";

export default function AppRouter() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<HomePage />}></Route>
        <Route path="/users" element={<UserPage />}></Route>
        <Route path="/admin/register" element={<AdminRegisterPage />}></Route>
        <Route path="/admin/login" element={<AdminLoginPage />}></Route>
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </div>
  );
}