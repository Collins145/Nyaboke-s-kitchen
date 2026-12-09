import React, { useState } from 'react'
import { FaBars, FaBell, FaChevronLeft, FaChevronRight, FaExternalLinkAlt, FaSignOutAlt, FaUtensils } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import { adminFetch } from '../adminApi'

const AdminHeader = ({ toggleSidebar , sidebarOpen, newOrder}) => {
  const navigate = useNavigate();
  // 1. Add state to track if the menu is open
  const [isNavCollapsed, setIsNavCollapsed] = useState(true);

  const handleLogout = async () => {
    try {
      const response = await adminFetch('admin-logout/', { method: 'POST' });
      if (!response.ok) throw new Error('The server could not end the admin session.');
      navigate('/admin-login', { replace: true });
    } catch (error) {
      console.error('Admin logout failed:', error);
      window.alert('Unable to log out. Please try again.');
    }
  }
  
  const handleNotificationClick = () => {
        if (newOrder > 0) {
            navigate('/not-confirmed'); // Standard route string assigned inside your App.js paths
        }
    };
  // 2. Toggle function
  const handleNavCollapse = () => setIsNavCollapsed(!isNavCollapsed);

  return (
    <nav className='navbar navbar-expand-lg navbar-dark sticky-top nk-admin-header'>

        <button className='btn nk-admin-sidebar-toggle me-3' onClick={toggleSidebar}>
            {sidebarOpen ? <FaChevronLeft /> : <FaChevronRight />}
        </button>
      <span className='navbar-brand h1 fw-bold mb-0 d-flex align-items-center nk-admin-brand'>
        <img src="/images/nyaboke-logo.png" alt="Nyaboke's Kitchen logo" className="me-2" width="60" height="60"/>
        Nyaboke's Kitchen
      </span>

      <button 
        className='navbar-toggler' 
        type='button' 
        onClick={handleNavCollapse} // 3. Use React click handler
      >
        <FaBars />
      </button>

      {/* 4. Use a template literal to toggle the 'show' class */}
      <div className={`${isNavCollapsed ? 'collapse' : ''} navbar-collapse`} id='adminNavbar'>
        <ul className='navbar-nav ms-auto align-items-center d-flex flex-row gap-3 mt-lg-0 mt-3'>
          <li className='nav-item'>
            <button
              className='btn d-flex align-items-center gap-2 px-3 nk-admin-logout'
              onClick={() => navigate('/')}
              title="Go to the customer home page"
            >
              <FaExternalLinkAlt />
              <span>View Site</span>
            </button>
          </li>

          <li className='nav-item'>
            <button className='btn btn-link position-relative p-2 border-0 nk-admin-notifications' onClick={handleNotificationClick} title={newOrder > 0 ? "view new orders" : "no new orders"}>
              <FaBell size={20} />
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill nk-admin-order-badge">
                {newOrder}
              </span>
            </button>
          </li>
          
          <li className='nav-item ms-2'>
            <button className='btn d-flex align-items-center gap-2 px-3 nk-admin-logout' onClick={handleLogout}>
              <FaSignOutAlt />
              <span>Logout</span>
            </button>
          </li>
        </ul>
      </div>
    </nav>
  )
}

export default AdminHeader