import { Navigate } from "react-router-dom";
import { useAdminAuth } from "../context/AdminAuthContext";

export default function ProtectedRoute({ children }) {
  const { token } = useAdminAuth();
  return token ? children : <Navigate to="/login" />;
}
