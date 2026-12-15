import { useContext } from "react";
import { Navigate, Outlet } from "react-router";
import AuthContext from "../contexts/auth-context.js";

export default function PrivateRoute() {
  const { isAuthenticated } = useContext(AuthContext);

  // Outlet muestra la ruta hija. Sin sesión redirigimos antes de montarla.
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
