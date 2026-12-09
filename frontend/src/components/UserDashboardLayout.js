import React from "react";
import UserSidebar from "./UserSidebar";
import "../styles/admin.css";

const UserDashboardLayout = ({ children }) => (
  <div className="d-flex nk-user-dashboard-shell">
    <UserSidebar />
    <main className="nk-admin-main with-sidebar nk-user-dashboard-content">
      {children}
    </main>
  </div>
);

export default UserDashboardLayout;
