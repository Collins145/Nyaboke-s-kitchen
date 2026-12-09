import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaThLarge,
  FaTruck,
  FaShoppingCart,
  FaClipboardList,
  FaHeart,
  FaUserCircle,
  FaSignOutAlt,
} from "react-icons/fa";

const UserSidebar = () => {
  const location = useLocation();
  const userName = localStorage.getItem("userName") || "Valued Guest";

  const handleLogout = () => {
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    window.location.href = "/login";
  };

  const navItems = [
    {
      to: "/dashboard",
      label: "Dashboard",
      icon: <FaThLarge className="nk-admin-nav-icon" />,
    },
    {
      to: "/dashboard/track-order",
      label: "Track Order",
      icon: <FaTruck className="nk-admin-nav-icon" />,
    },
    {
      to: "/cart",
      label: "My Cart",
      icon: <FaShoppingCart className="nk-admin-nav-icon" />,
    },
    {
      to: "/my-orders",
      label: "My Orders",
      icon: <FaClipboardList className="nk-admin-nav-icon" />,
    },
    {
      to: "/wishlist",
      label: "Wishlist",
      icon: <FaHeart className="nk-admin-nav-icon" />,
    },
    {
      to: "/profile",
      label: "Profile",
      icon: <FaUserCircle className="nk-admin-nav-icon" />,
    },
  ];

  return (
    <div className="sidebar nk-admin-sidebar nk-user-sidebar">
      {/* Brand logo profile section */}
      <div className="nk-admin-sidebar-profile">
        <div className="nk-admin-sidebar-logo">
          <img src="/images/nyaboke-logo.png" alt="Nyaboke's Kitchen logo" />
        </div>
        <h5>{userName}</h5>
      </div>

      {/* Sidebar Navigation Links */}
      <div className="list-group nk-admin-sidebar-links">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`nk-admin-nav-link ${location.pathname === item.to ? "is-active" : ""}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        ))}

        <button
          type="button"
          onClick={handleLogout}
          className="nk-admin-nav-link nk-user-logout-link text-start border-0 bg-transparent"
        >
          <FaSignOutAlt className="nk-admin-nav-icon" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default UserSidebar;
