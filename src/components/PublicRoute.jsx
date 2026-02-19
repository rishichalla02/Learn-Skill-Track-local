import { Navigate } from "react-router-dom";

const PublicRoute = ({ children }) => {
  const isAuthenticated = !!localStorage.getItem("authUser");

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : children;
};

export default PublicRoute;