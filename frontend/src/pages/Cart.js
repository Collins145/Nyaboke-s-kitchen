import React, { useEffect, useState } from "react";
import UserDashboardLayout from "../components/UserDashboardLayout";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import {
  FaMinus,
  FaPlus,
  FaShoppingCart,
  FaTrash,
  FaArrowRight,
} from "react-icons/fa";
import { useCart } from "../context/CartContext";
import { API_URL } from "../api";

const Cart = () => {
  const userId = localStorage.getItem("userId");
  const [cartItems, setCartItems] = useState([]);
  const [grandTotal, setgrandTotal] = useState(0);
  const navigate = useNavigate();

  const { setCartCount } = useCart();

  useEffect(() => {
    if (!userId) {
      navigate("/login");
      return;
    }
    fetch(`${API_URL}/api/cart/${userId}/`)
      .then((res) => res.json())
      .then((data) => {
        const fetchedData = Array.isArray(data) ? data : [];
        setCartItems(fetchedData);
        setCartCount(fetchedData.length);

        const total = fetchedData.reduce((sum, item) => {
          return sum + parseFloat(item.food.price) * item.quantity;
        }, 0);
        setgrandTotal(total);
      })
      .catch((err) => console.error("Error fetching cart:", err));
  }, [userId, navigate, setCartCount]);

  const recalc = (cleanData) => {
    setCartItems(cleanData);
    setCartCount(cleanData.length);
    const total = cleanData.reduce((sum, item) => {
      return sum + parseFloat(item.food.price) * item.quantity;
    }, 0);
    setgrandTotal(total);
  };

  const updateQuantity = async (OrderId, newQty) => {
    if (newQty < 1) return;
    try {
      const response = await fetch(`${API_URL}/api/cart/update_quantity/`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          OrderId: OrderId,
          quantity: newQty,
        }),
      });
      const data = await response.json();
      if (response.status === 200) {
        const updated = await fetch(`${API_URL}/api/cart/${userId}/`);
        const freshData = await updated.json();
        recalc(Array.isArray(freshData) ? freshData : []);
      } else {
        toast.error(data.message || "Something went Wrong");
      }
    } catch (error) {
      toast.error("Server error. Please try again later.");
    }
  };

  const deleteCartItem = async (OrderId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to remove this item?",
    );
    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/api/cart/delete/${OrderId}/`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (response.status === 200) {
        const updated = await fetch(`${API_URL}/api/cart/${userId}/`);
        const freshData = await updated.json();
        recalc(Array.isArray(freshData) ? freshData : []);
        toast.success("Item removed from cart");
      } else {
        toast.error(data.message || "Something went Wrong");
      }
    } catch (error) {
      toast.error("Server error. Please try again later.");
    }
  };

  return (
    <UserDashboardLayout>
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="nk-cart-page">
        <div className="container py-5">
          <div className="nk-page-head text-center mb-5">
            <span className="nk-eyebrow d-block">Your Selection</span>
            <h2 className="nk-page-title mb-2">
              <FaShoppingCart className="me-2 text-orange" /> Shopping Cart
            </h2>
            <p className="text-muted mb-0">
              Review your meals before heading to checkout
            </p>
          </div>

          {cartItems.length === 0 ? (
            <div className="nk-cart-empty text-center py-5">
              <FaShoppingCart size={56} className="text-orange mb-3" />
              <h4 className="text-navy fw-bold">Your Cart Is Empty</h4>
              <p className="text-muted mb-4">
                Looks like you haven't added anything delicious yet.
              </p>
              <button
                className="nk-btn-orange border-0"
                onClick={() => navigate("/")}
              >
                Browse The Menu
              </button>
            </div>
          ) : (
            <>
              <div className="nk-cart-list">
                {cartItems.map((item) => (
                  <div key={item.id} className="nk-cart-card">
                    <img
                      src={
                        item.food.image?.startsWith("http")
                          ? item.food.image
                          : `${API_URL}${item.food.image}`
                      }
                      className="nk-cart-img"
                      alt={item.food.item_name}
                    />
                    <div className="nk-cart-body">
                      <div className="nk-cart-info">
                        <h5 className="text-navy fw-bold mb-1">
                          {item.food.item_name}
                        </h5>
                        <p className="text-muted small mb-2">
                          {item.food.description}
                        </p>
                        <span className="nk-craving-price">
                          KSh {item.food.price}
                        </span>
                      </div>
                      <div className="nk-cart-actions">
                        <div className="nk-qty-group">
                          <button
                            className="nk-qty-btn"
                            disabled={item.quantity <= 1}
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                          >
                            <FaMinus size={12} />
                          </button>
                          <span className="fw-bold px-2 text-navy">
                            {item.quantity}
                          </span>
                          <button
                            className="nk-qty-btn"
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                          >
                            <FaPlus size={12} />
                          </button>
                        </div>
                        <span className="nk-cart-line-total">
                          KSh{" "}
                          {(
                            parseFloat(item.food.price) * item.quantity
                          ).toFixed(2)}
                        </span>
                        <button
                          className="nk-remove-btn"
                          onClick={() => deleteCartItem(item.id)}
                        >
                          <FaTrash size={13} className="me-1" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="nk-cart-summary">
                <div className="nk-cart-summary-row">
                  <span className="text-muted">Items</span>
                  <span className="fw-bold text-navy">{cartItems.length}</span>
                </div>
                <div className="nk-cart-summary-row">
                  <span className="text-muted">Subtotal</span>
                  <span className="fw-bold text-navy">
                    KSh {grandTotal.toFixed(2)}
                  </span>
                </div>
                <div className="nk-cart-summary-row nk-cart-summary-total">
                  <span>Total</span>
                  <span>KSh {grandTotal.toFixed(2)}</span>
                </div>
                <button
                  className="nk-btn-orange w-100 border-0 d-flex align-items-center justify-content-center mt-3"
                  onClick={() => navigate("/payment")}
                >
                  Proceed To Payment <FaArrowRight className="ms-2" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </UserDashboardLayout>
  );
};

export default Cart;
