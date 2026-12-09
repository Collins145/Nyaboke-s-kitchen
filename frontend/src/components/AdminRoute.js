import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { adminFetch } from "../adminApi";

const AdminRoute = () => {
  const [status, setStatus] = useState("checking");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    adminFetch("https://parampara-and-palms.onrender.com/api/admin-session/")
      .then((response) => {
        if (response.status === 401 || response.status === 403) {
          if (active) setStatus("unauthorized");
          return;
        }
        if (!response.ok) throw new Error("Admin session check failed.");
        if (active) setStatus("authorized");
      })
      .catch(() => {
        if (active) setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [retry]);

  if (status === "checking") {
    return <div className="text-center py-5">Verifying admin session…</div>;
  }
  if (status === "unauthorized") {
    return <Navigate to="/admin-login" replace />;
  }
  if (status === "error") {
    return (
      <div className="container py-5 text-center" role="alert">
        <p>Unable to verify your admin session. Check your connection and try again.</p>
        <button className="btn btn-primary" onClick={() => setRetry((value) => value + 1)}>
          Retry
        </button>
      </div>
    );
  }

  return <Outlet />;
};

export default AdminRoute;
