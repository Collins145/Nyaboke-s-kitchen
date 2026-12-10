import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
    FaThLarge, FaUsers, FaEdit, FaUtensils, 
    FaClipboardList, FaFileAlt, FaSearch, FaComments,
    FaChevronDown, FaChevronRight 
} from 'react-icons/fa';

const AdminSidebar = () => {
    const location = useLocation();

    // Manages expanding/collapsing state for all three drop-down nodes explicitly
    const [openMenus, setOpenMenus] = useState({
        category: false,
        menu: false,
        orders: false
    });

    const toggleMenu = (menuName) => {
        setOpenMenus((prev) => ({
            ...prev,
            [menuName]: !prev[menuName]
        }));
    };

    return (
        <div className="sidebar nk-admin-sidebar">
                {/* Brand logo profile section */}
                <div className="nk-admin-sidebar-profile">
                    <div className="nk-admin-sidebar-logo">
                        <img 
                            src="/images/nyaboke-logo.png"
                            alt="Nyaboke's Kitchen logo"
                        />
                    </div>
                    <h5>Admin</h5>
                </div>

                {/* Sidebar Mapping Links Matrix */}
                <div className="list-group nk-admin-sidebar-links">
                    
                    {/* 1. Dashboard Routing Node */}
                    <Link 
                        to="/admin-dashboard" 
                        className={`nk-admin-nav-link ${location.pathname === '/admin-dashboard' ? 'is-active' : ''}`}
                    >
                        <FaThLarge className="nk-admin-nav-icon" />
                        <span>Dashboard</span>
                    </Link>

                    {/* 2. Registered Users Management Link */}
                    <Link 
                        to="/manage-users" 
                        className={`nk-admin-nav-link ${location.pathname === '/manage-users' ? 'is-active' : ''}`}
                    >
                        <FaUsers className="nk-admin-nav-icon" />
                        <span>Reg Users</span>
                    </Link>

                    {/* 3. Food Category Dropdown Toggle Selector */}
                    <button 
                        onClick={() => toggleMenu('category')}
                        className="nk-admin-nav-link nk-admin-nav-toggle"
                    >
                        <div className="d-flex align-items-center">
                            <FaEdit className="nk-admin-nav-icon" />
                            <span>Food Category</span>
                        </div>
                        {openMenus.category ? <FaChevronDown className="nk-admin-chevron" /> : <FaChevronRight className="nk-admin-chevron" />}
                    </button>

                    {/* Nested Targets sub-tree for Categories */}
                    {openMenus.category && (
                        <div className="nk-admin-submenu">
                            <Link to="/add-category" className={`nk-admin-sub-link ${location.pathname === '/add-category' ? 'is-active' : ''}`}>
                                <i className="fas fa-plus me-2 small"></i>Add Category
                            </Link>
                            <Link to="/manage-category" className={`nk-admin-sub-link ${location.pathname === '/manage-category' ? 'is-active' : ''}`}>
                                <i className="fas fa-tasks me-2 small"></i>Manage Category
                            </Link>
                        </div>
                    )}

                    {/* 4. Food Menu Dropdown Toggle Selector */}
                    <button 
                        onClick={() => toggleMenu('menu')}
                        className="nk-admin-nav-link nk-admin-nav-toggle"
                    >
                        <div className="d-flex align-items-center">
                            <FaUtensils className="nk-admin-nav-icon" />
                            <span>Food Menu</span>
                        </div>
                        {openMenus.menu ? <FaChevronDown className="nk-admin-chevron" /> : <FaChevronRight className="nk-admin-chevron" />}
                    </button>

                    {/* Nested Targets sub-tree for Catalog Items */}
                    {openMenus.menu && (
                        <div className="nk-admin-submenu">
                            <Link to="/add-food" className={`nk-admin-sub-link ${location.pathname === '/add-food' ? 'is-active' : ''}`}>
                                <i className="fas fa-plus me-2 small"></i>Add Food Item
                            </Link>
                            <Link to="/manage-food" className={`nk-admin-sub-link ${location.pathname === '/manage-food' ? 'is-active' : ''}`}>
                                <i className="fas fa-tasks me-2 small"></i>Manage Food
                            </Link>
                            <Link to="/manage-zones" className={`nk-admin-sub-link ${location.pathname === '/manage-zones' ? 'is-active' : ''}`}>
                                <i className="fas fa-truck me-2 small"></i>Delivery Zones
                            </Link>
                            <Link to="/manage-coupons" className={`nk-admin-sub-link ${location.pathname === '/manage-coupons' ? 'is-active' : ''}`}>
                                <i className="fas fa-tags me-2 small"></i>Coupons
                            </Link>
                        </div>
                    )}

                    {/* 5. Orders Lifecycle Dropdown Selector */}
                    <button 
                        onClick={() => toggleMenu('orders')}
                        className="nk-admin-nav-link nk-admin-nav-toggle"
                    >
                        <div className="d-flex align-items-center">
                            <FaClipboardList className="nk-admin-nav-icon" />
                            <span>Orders</span>
                        </div>
                        {openMenus.orders ? <FaChevronDown className="nk-admin-chevron" /> : <FaChevronRight className="nk-admin-chevron" />}
                    </button>

                    {/* Nested Sub-routes explicitly aligned with targets mapped inside App.js */}
                    {openMenus.orders && (
                        <div className="nk-admin-submenu">
                            <Link to="/not-confirmed" className={`nk-admin-sub-link ${location.pathname === '/not-confirmed' ? 'is-active' : ''}`}>
                                New Orders
                            </Link>
                            <Link to="/confirmed" className={`nk-admin-sub-link ${location.pathname === '/confirmed' ? 'is-active' : ''}`}>
                                Confirmed Orders
                            </Link>
                            <Link to="/being-prepared" className={`nk-admin-sub-link ${location.pathname === '/being-prepared' ? 'is-active' : ''}`}>
                                Preparing Food
                            </Link>
                            <Link to="/pickup" className={`nk-admin-sub-link ${location.pathname === '/pickup' ? 'is-active' : ''}`}>
                                Ready for Pickup
                            </Link>
                            <Link to="/delivered" className={`nk-admin-sub-link ${location.pathname === '/delivered' ? 'is-active' : ''}`}>
                                Delivered Orders
                            </Link>
                            <Link to="/cancelled" className={`nk-admin-sub-link ${location.pathname === '/cancelled' ? 'is-active' : ''}`}>
                                Cancelled Orders
                            </Link>
                            <Link to="/all-orders" className={`nk-admin-sub-link ${location.pathname === '/all-orders' ? 'is-active' : ''}`}>
                                All Orders
                            </Link>
                        </div>
                    )}

                    {/* 6. Between Dates Report Node Links */}
                    <Link 
                        to="/order-report" 
                        className={`nk-admin-nav-link ${location.pathname === '/order-report' ? 'is-active' : ''}`}
                    >
                        <FaFileAlt className="nk-admin-nav-icon" />
                        <span>B/w Dates Report</span>
                    </Link>

                    {/* 7. Global Search Tool Node */}
                    <Link 
                        to="/search-orders" 
                        className={`nk-admin-nav-link ${location.pathname === '/search-orders' ? 'is-active' : ''}`}
                    >
                        <FaSearch className="nk-admin-nav-icon" />
                        <span>Search</span>
                    </Link>

                    {/* 8. View Customer-Facing Site Link */}
                    <Link
                        to="/"
                        className="nk-admin-nav-link"
                    >
                        <i className="fas fa-external-link-alt nk-admin-nav-icon"></i>
                        <span>View Site</span>
                    </Link>

                    {/* 9. User Feedback Oversight Center */}
                    <Link 
                        to="/manage-reviews" 
                        className={`nk-admin-nav-link ${location.pathname === '/manage-reviews' ? 'is-active' : ''}`}
                    >
                        <FaComments className="nk-admin-nav-icon" />
                        <span>Manage Reviews</span>
                    </Link>

                </div>
        </div>
    );
};

export default AdminSidebar;