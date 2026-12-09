import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaLock, FaSignInAlt } from "react-icons/fa";
import "../styles/admin.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import PublicLayout from "../components/PublicLayout";
import { adminFetch, initializeAdminCsrf } from "../adminApi";

const AdminLogin = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await initializeAdminCsrf();
      const response = await adminFetch("admin-login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      setPassword("");

      if (response.ok) {
        toast.success("Admin login successful");
        navigate("/admin-dashboard", { replace: true });
      } else {
        toast.error(data.message || "Invalid credentials");
      }
    } catch (error) {
      setPassword("");
      toast.error(
        "Unable to log in. Please check your connection and try again.",
      );
      console.error("Admin login failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <PublicLayout>
      <div
        className="nk-admin-login-page d-flex justify-content-center align-items-center"
        style={{
          backgroundImage:
            'linear-gradient(135deg, rgba(20, 33, 61, 0.78), rgba(20, 33, 61, 0.3)), url("/images/b5.png")',
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        <div className="card p-4 shadow-lg nk-admin-login-card">
          <h4 className="text-center mb-4 nk-auth-title">
            <FaUser className="me-4" /> Login
          </h4>
          <form onSubmit={handleLogin} autoComplete="off">
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="form-control nk-auth-input"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                autoComplete="off"
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control nk-auth-input"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="off"
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-success w-100 nk-brand-button"
              disabled={isSubmitting}
            >
              <FaSignInAlt className="me-2" /> Login
            </button>
          </form>
        </div>
        <ToastContainer
          position="bottom-center"
          autoClose={3000}
          hideProgressBar={true}
          closeOnClick={true}
          pauseOnHover={true}
          draggable={true}
          theme="colored"
        />
      </div>
    </PublicLayout>
  );
};

export default AdminLogin;
