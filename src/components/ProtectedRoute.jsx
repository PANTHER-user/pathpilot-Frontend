import { Navigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return null; // wait, don't redirect yet
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

export default ProtectedRoute;