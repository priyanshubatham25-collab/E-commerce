import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getAccessToken } from "../utills/auth";

export default function PrivateRouter({ redirectTo = "/login" }) {
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(getAccessToken()));

  useEffect(() => {
      const syncAuthentication = () => {
          setIsAuthenticated(Boolean(getAccessToken()));
      };

      window.addEventListener("auth-change", syncAuthentication);
      window.addEventListener("storage", syncAuthentication);
      return () => {
          window.removeEventListener("auth-change", syncAuthentication);
          window.removeEventListener("storage", syncAuthentication);
      };
  }, []);

  return isAuthenticated ? <Outlet /> : <Navigate to={redirectTo} replace />;
}
