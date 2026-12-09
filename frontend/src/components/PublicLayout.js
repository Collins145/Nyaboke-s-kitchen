import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
  FaHeart,
  FaHome,
  FaShoppingCart,
  FaSignInAlt,
  FaUserPlus,
  FaUtensils,
  FaUser,
  FaHamburger,
  FaUserCircle,
  FaCogs,
  FaSignOutAlt,
  FaEnvelope,
  FaInfoCircle,
  FaConciergeBell
} from 'react-icons/fa';

import '../styles/Layout.css';

import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { API_URL } from '../api';

import Chatbot from './Chatbot';


const PublicLayout = ({ children }) => {


  const [isLoggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");

  const { cartCount, setCartCount } = useCart();
  const { wishlistCount, setWishlistCount } = useWishlist();


  const navigate = useNavigate();


  const userId = localStorage.getItem("userId");
  const name = localStorage.getItem("userName");



  // Fetch Cart Count
  const fetchCartCount = async () => {

    if(userId){

      try{

        const response = await fetch(
          `${API_URL}/api/cart/${userId}/`
        );

        const data = await response.json();


        if(Array.isArray(data)){

          setCartCount(data.length);

        }
        else{

          setCartCount(
            data.cartItemCount || 0
          );

        }


      }
      catch(error){

        console.log(
          "Cart error:",
          error
        );

      }

    }

  };





  // Fetch Wishlist Count
  const fetchWishlistCount = async () => {


    if(userId){

      try{


        const response = await fetch(
          `${API_URL}/api/wishlist/${userId}/`
        );


        const data = await response.json();



        if(Array.isArray(data)){

          setWishlistCount(data.length);

        }
        else{

          setWishlistCount(
            data.wishlistItemCount || 0
          );

        }



      }
      catch(error){

        console.log(
          "Wishlist error:",
          error
        );

      }

    }


  };






  // Login check
  useEffect(()=>{


    if(userId && name){

      setLoggedIn(true);
      setUserName(name);

      fetchCartCount();
      fetchWishlistCount();

    }


  },[userId,name]);







  // Logout
  const handleLogout = ()=>{


    localStorage.removeItem("userId");
    localStorage.removeItem("userName");


    setLoggedIn(false);
    setUserName("");


    setCartCount(0);
    setWishlistCount(0);


    navigate("/login");


  };






  return (

    <div>


      {/* Top info bar */}

      <div className="nk-topbar">

        <span>
          <i className="far fa-clock me-2"></i>
          Open Mon - Sun: 8:00 AM - 10:00 PM
        </span>

        <span className="nk-topbar-right">
          <a href="tel:+254700000000" className="nk-topbar-link">
            <i className="fas fa-phone me-2"></i>
            +254 700 000 000
          </a>
          <a href="mailto:hello@nyabokeskitchen.co.ke" className="nk-topbar-link">
            <i className="fas fa-envelope me-2"></i>
            hello@nyabokeskitchen.co.ke
          </a>
        </span>

      </div>


      {/* Navbar */}

      <nav className="navbar navbar-expand-lg nk-navbar sticky-top">

        <div className="container-fluid">


          <Link
            className="navbar-brand fw-bold nk-brand"
            to="/"
          >

            <img
              src="/images/nyaboke-logo-transparent.png"
              alt="Nyaboke's Kitchen logo"
              width="60"
              height="60"
              className="me-1"
            />

            Nyaboke's Kitchen

          </Link>





          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarSupportedContent"
          >

            <span className="navbar-toggler-icon"></span>

          </button>





          <div
            className="collapse navbar-collapse"
            id="navbarSupportedContent"
          >


            <ul className="navbar-nav nk-primary-nav">





              <li className="nav-item">

                <Link
                  className="nav-link nk-nav-link"
                  to="/"
                >

                  <FaHome className="me-1"/>
                  Home

                </Link>

              </li>






              <li className="nav-item">

                <Link
                  className="nav-link nk-nav-link"
                  to="/about"
                >

                  <FaInfoCircle className="me-1"/>
                  About

                </Link>

              </li>

              <li className="nav-item">

                <Link
                  className="nav-link nk-nav-link"
                  to="/services"
                >

                  <FaConciergeBell className="me-1"/>
                  Services

                </Link>

              </li>

              <li className="nav-item">

                <Link
                  className="nav-link nk-nav-link"
                  to="/contact-us"
                >

                  <FaEnvelope className="me-1"/>
                  Contact Us

                </Link>

              </li>

              <li className="nav-item">

                <Link
                  className="nav-link nk-nav-link"
                  to="/food-menu"
                >

                  <FaUtensils className="me-1"/>
                  Menu

                </Link>

              </li>

            </ul>

            <ul
              className={`navbar-nav nk-account-nav ${!isLoggedIn ? 'nk-account-nav-guest' : ''}`}
            >
              {!isLoggedIn ? (

                <>


                <li className="nav-item">

                  <Link
                    className="nav-link nk-nav-link nk-account-link nk-account-link-login"
                    to="/login"
                  >

                    <FaSignInAlt className="me-1"/>
                    Login

                  </Link>

                </li>




                <li className="nav-item">

                  <Link
                    className="nav-link nk-nav-link nk-account-link nk-account-link-register"
                    to="/register"
                  >

                    <FaUserPlus className="me-1"/>
                    Register

                  </Link>

                </li>





                </>



              ) : (



                <>


                <li className="nav-item">

                  <Link
                    className="nav-link nk-nav-link"
                    to="/my-orders"
                  >

                    <FaHamburger className="me-1"/>
                    My Orders

                  </Link>

                </li>





                <li className="nav-item">

                  <Link
                    className="nav-link nk-nav-link"
                    to="/cart"
                  >

                    <FaShoppingCart className="me-1"/>

                    Cart

                    {
                      cartCount > 0 &&
                      ` (${cartCount})`
                    }

                  </Link>

                </li>







                <li className="nav-item">

                  <Link
                    className="nav-link nk-nav-link"
                    to="/wishlist"
                  >

                    <FaHeart className="me-1 text-danger"/>

                    Wishlist

                    {
                      wishlistCount > 0 &&
                      ` (${wishlistCount})`
                    }


                  </Link>

                </li>







                <li className="nav-item dropdown">


                  <button

                    className="nav-link btn btn-link dropdown-toggle text-capitalize border-0 nk-nav-link"

                    data-bs-toggle="dropdown"

                  >

                    <FaUserCircle className="me-1"/>

                    {userName}


                  </button>




                  <ul className="dropdown-menu dropdown-menu-end">


                    <li>

                      <Link
                        className="dropdown-item"
                        to="/profile"
                      >

                        <FaUser className="me-1"/>
                        Profile

                      </Link>

                    </li>




                    <li>

                      <Link
                        className="dropdown-item"
                        to="/change-password"
                      >

                        <FaCogs className="me-1"/>
                        Settings

                      </Link>

                    </li>



                    <li>
                      <hr className="dropdown-divider"/>
                    </li>




                    <li>

                      <button
                        className="dropdown-item"
                        onClick={handleLogout}
                      >

                        <FaSignOutAlt className="me-1"/>
                        Logout

                      </button>


                    </li>


                  </ul>


                </li>



                </>


              )}



            </ul>


          </div>



        </div>


      </nav>







      {/* ONLY ONE PAGE RENDER */}

      <div className="min-vh-100">

          {children}

      </div>







      {/* ONLY ONE CHATBOT */}

      <Chatbot />







      {/* Footer */}

      <footer
        className="nk-footer"
        style={{
          backgroundColor: '#14213d',
          color: '#fff8f0',
          padding: '56px 0 24px',
        }}
      >
        <div className="container">
          <div className="row g-4">
            <div className="col-md-4">
              <img
                src="/images/nyaboke-logo.png"
                alt="Nyaboke's Kitchen logo"
                width="56"
                height="56"
                className="mb-3"
              />
              <h5 className="fw-bold" style={{ color: '#fca311' }}>
                Nyaboke's Kitchen
              </h5>
              <p className="small" style={{ opacity: 0.8 }}>
                Fresh, homemade Kenyan meals — made with love, delivered to
                your doorstep.
              </p>
            </div>
            <div className="col-md-4">
              <h6
                className="text-uppercase fw-bold mb-3"
                style={{ color: '#fca311' }}
              >
                Quick Links
              </h6>
              <ul className="list-unstyled small" style={{ opacity: 0.85 }}>
                <li>
                  <Link to="/" className="nk-footer-link">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/food-menu" className="nk-footer-link">
                    Menu
                  </Link>
                </li>
                <li>
                  <Link to="/contact-us" className="nk-footer-link">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
            <div className="col-md-4">
              <h6
                className="text-uppercase fw-bold mb-3"
                style={{ color: '#fca311' }}
              >
                Get in Touch
              </h6>
              <p className="small mb-1" style={{ opacity: 0.85 }}>
                <i className="fas fa-phone me-2" style={{ color: '#fca311' }}></i>
                +254 700 000 000
              </p>
              <p className="small mb-1" style={{ opacity: 0.85 }}>
                <i className="fas fa-envelope me-2" style={{ color: '#fca311' }}></i>
                hello@nyabokeskitchen.co.ke
              </p>
              <p className="small mb-0" style={{ opacity: 0.85 }}>
                <i className="fas fa-map-marker-alt me-2" style={{ color: '#fca311' }}></i>
                Nairobi, Kenya
              </p>
            </div>
          </div>
          <div
            className="text-center small mt-4 pt-3"
            style={{
              borderTop: '1px solid rgba(255,248,240,0.15)',
              opacity: 0.7,
            }}
          >
            © 2026 Nyaboke's Kitchen. All rights reserved.
          </div>
        </div>
      </footer>




    </div>

  );

};


export default PublicLayout;