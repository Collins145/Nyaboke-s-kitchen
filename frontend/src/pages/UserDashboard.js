import React, { useEffect, useState } from "react";
import UserDashboardLayout from "../components/UserDashboardLayout";
import { Link } from "react-router-dom";
import { getMenuPhoto } from "../menuImages";
import { API_URL } from "../api";
import "../styles/admin.css";

const UserDashboard = () => {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter Control State Hooks
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [priceSort, setPriceSort] = useState("default");
  const [priceRangeFilter, setPriceRangeFilter] = useState("all");
  const [mealTypeFilter, setMealTypeFilter] = useState("all");

  // Pagination State Controls (same setup as the food-menu page)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const userName = localStorage.getItem("userName") || "Valued Guest";

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/food/`).then((res) => res.json()),
      fetch(`${API_URL}/api/categories/`).then((res) => res.json()),
    ])
      .then(([foodData, catData]) => {
        const cleanFood = Array.isArray(foodData)
          ? foodData
          : foodData.food || [];
        const cleanCat = Array.isArray(catData)
          ? catData
          : catData.categories || [];
        setFoods(cleanFood);
        setCategories(cleanCat);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading dashboard menu:", err);
        setLoading(false);
      });
  }, []);

  const getFilteredAndSortedFoods = () => {
    let output = [...foods];

    // 1. Search Box Filter
    if (searchTerm.trim() !== "") {
      const keyword = searchTerm.toLowerCase();
      output = output.filter((dish) =>
        (dish.item_name || dish.name || "").toLowerCase().includes(keyword),
      );
    }

    // 2. Category Selection Dropdown
    if (selectedCategory !== "all") {
      output = output.filter(
        (dish) =>
          String(dish.category) === String(selectedCategory) ||
          String(dish.category_name || "").toLowerCase() ===
            String(selectedCategory).toLowerCase(),
      );
    }

    // 3. Meal Type Filter (Breakfast / Lunch / Dinner)
    if (mealTypeFilter !== "all") {
      output = output.filter(
        (dish) => (dish.meal_type || "lunch").toLowerCase() === mealTypeFilter,
      );
    }

    // 4. Price Bracket Dropdown
    if (priceRangeFilter !== "all") {
      output = output.filter((dish) => {
        const price = parseFloat(dish.price || 0);
        if (priceRangeFilter === "under200") return price < 200;
        if (priceRangeFilter === "200to500")
          return price >= 200 && price <= 500;
        if (priceRangeFilter === "above500") return price > 500;
        return true;
      });
    }

    // 5. Sort By Price Dropdown
    if (priceSort === "lowToHigh") {
      output.sort(
        (a, b) => parseFloat(a.price || 0) - parseFloat(b.price || 0),
      );
    } else if (priceSort === "highToLow") {
      output.sort(
        (a, b) => parseFloat(b.price || 0) - parseFloat(a.price || 0),
      );
    } else if (priceSort === "aToZ") {
      output.sort((a, b) =>
        (a.item_name || a.name || "").localeCompare(
          b.item_name || b.name || "",
        ),
      );
    } else if (priceSort === "zToA") {
      output.sort((a, b) =>
        (b.item_name || b.name || "").localeCompare(
          a.item_name || a.name || "",
        ),
      );
    }

    return output;
  };

  // Reset back to page 1 whenever any filter changes (same as food-menu)
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, priceSort, priceRangeFilter, mealTypeFilter]);

  const filteredDishes = getFilteredAndSortedFoods();

  // Pagination slice (same as food-menu)
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const displayedDishes = filteredDishes.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.ceil(filteredDishes.length / itemsPerPage);

  return (
    <UserDashboardLayout>
      <style>
        {`
                        .nk-dash-hero {
                            background-color: #14213d;
                            color: #fff;
                            padding: 40px 32px;
                        }
                        .nk-dash-hero h2 { color: #fff; font-weight: 800; font-size: 2rem; margin: 6px 0 0; }
                        .nk-dash-hero .nk-eyebrow2 {
                            color: #fca311;
                            font-size: 0.75rem;
                            font-weight: 700;
                            letter-spacing: 0.16em;
                            text-transform: uppercase;
                        }
                        .nk-dish-grid { align-items: stretch; }
                        .nk-dish-grid .mb-4 { margin-bottom: 1.75rem !important; }
                        .nk-menu-card {
                            background: #fff;
                            border-radius: 18px;
                            overflow: hidden;
                            border: 1px solid rgba(20,33,61,0.06);
                            box-shadow: 0 6px 24px rgba(20,33,61,0.08);
                            height: 100%;
                            display: flex;
                            flex-direction: column;
                            transition: transform 0.25s ease, box-shadow 0.25s ease;
                        }
                        .nk-menu-card:hover {
                            transform: translateY(-6px);
                            box-shadow: 0 16px 36px rgba(20,33,61,0.14);
                        }
                        .nk-menu-card .nk-dish-img-wrap {
                            height: 200px;
                            overflow: hidden;
                            background: #f3ede4;
                            flex-shrink: 0;
                        }
                        .nk-menu-card .nk-dish-img-wrap img {
                            width: 100%;
                            height: 100%;
                            object-fit: cover;
                            display: block;
                        }
                        .nk-menu-card .card-body {
                            flex: 1;
                            display: flex;
                            flex-direction: column;
                            padding: 1.25rem 1.4rem;
                        }
                        .nk-menu-card .card-title {
                            color: #14213d;
                            font-size: 1.05rem;
                            line-height: 1.35;
                            display: -webkit-box;
                            -webkit-line-clamp: 2;
                            -webkit-box-orient: vertical;
                            overflow: hidden;
                        }
                        .nk-menu-card .nk-dish-badge {
                            flex-shrink: 0;
                            max-width: 45%;
                            overflow: hidden;
                            text-overflow: ellipsis;
                            white-space: nowrap;
                        }
                        .nk-menu-card .nk-card-footer {
                            margin-top: auto;
                            padding-top: 0.9rem;
                            border-top: 1px solid rgba(20,33,61,0.07);
                        }
                        .nk-menu-price {
                            color: #14213d;
                            font-weight: 800;
                            font-size: 1.2rem;
                            margin-bottom: 0.75rem !important;
                        }
                        .nk-menu-order-btn {
                            background-color: #fca311;
                            color: #14213d !important;
                            border: 2px solid #fca311;
                            font-weight: 700;
                            border-radius: 999px;
                        }
                        .nk-menu-order-btn:hover { background-color: #e6930d; border-color: #e6930d; }
                        .page-link { color: #14213d; border-color: rgba(20,33,61,0.2); }
                        .page-item.active .page-link { background-color: #14213d; border-color: #14213d; color: #fff; }
                        .page-link:hover { background-color: #fca311; border-color: #fca311; color: #14213d; }
                    `}
      </style>

      {/* --- DASHBOARD HERO --- */}
      <div className="nk-dash-hero">
        <span className="nk-eyebrow2">Nyaboke's Kitchen</span>
        <h2>Welcome back, {userName}!</h2>
      </div>

      <div className="container py-4 px-4">
          {/* --- MEAL TYPE QUICK FILTER TABS (same as food-menu) --- */}
          <div className="d-flex flex-wrap justify-content-center gap-2 mb-4">
            {[{ key: 'all', label: 'All Meals', icon: 'fa-utensils' },
              { key: 'breakfast', label: 'Breakfast', icon: 'fa-mug-hot' },
              { key: 'lunch', label: 'Lunch', icon: 'fa-drumstick-bite' },
              { key: 'dinner', label: 'Dinner', icon: 'fa-moon' }].map(tab => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setMealTypeFilter(tab.key)}
                className="btn rounded-pill px-4 fw-bold"
                style={mealTypeFilter === tab.key
                  ? { backgroundColor: '#14213d', color: '#fff', borderColor: '#14213d' }
                  : { backgroundColor: '#fff', color: '#14213d', borderColor: 'rgba(20,33,61,0.25)' }}
              >
                <i className={`fas ${tab.icon} me-2`}></i>{tab.label}
              </button>
            ))}
          </div>

          {/* --- MULTI-DROPDOWN FILTER BAR --- */}
          <div
            className="card border-0 shadow-sm p-4 mb-4 bg-white"
            style={{ borderRadius: "18px" }}
          >
            <div className="row g-3 align-items-end">
              <div className="col-xl-3 col-md-6">
                <label className="form-label small fw-bold text-muted text-uppercase mb-2">
                  Search Dish
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0 text-muted">
                    <i className="fas fa-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control bg-light border-start-0 ps-0"
                    placeholder="Type dish name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ height: "42px", fontSize: "0.95rem" }}
                  />
                </div>
              </div>

              <div className="col-xl-3 col-md-6">
                <label className="form-label small fw-bold text-muted text-uppercase mb-2">
                  Category Selection
                </label>
                <select
                  className="form-select bg-light"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  style={{ height: "42px", fontSize: "0.95rem" }}
                >
                  <option value="all">All Food Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id || cat.category_name}>
                      {cat.category_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-xl-3 col-md-6">
                <label className="form-label small fw-bold text-muted text-uppercase mb-2">
                  Filter By Price
                </label>
                <select
                  className="form-select bg-light"
                  value={priceRangeFilter}
                  onChange={(e) => setPriceRangeFilter(e.target.value)}
                  style={{ height: "42px", fontSize: "0.95rem" }}
                >
                  <option value="all">All Price Brackets</option>
                  <option value="under200">Under KSh 200</option>
                  <option value="200to500">KSh 200 - KSh 500</option>
                  <option value="above500">Above KSh 500</option>
                </select>
              </div>

              <div className="col-xl-3 col-md-6">
                <label className="form-label small fw-bold text-muted text-uppercase mb-2">
                  Sort By Price
                </label>
                <select
                  className="form-select bg-light"
                  value={priceSort}
                  onChange={(e) => setPriceSort(e.target.value)}
                  style={{ height: "42px", fontSize: "0.95rem" }}
                >
                  <option value="default">Default</option>
                  <option value="lowToHigh">Low to High</option>
                  <option value="highToLow">High to Low</option>
                  <option value="aToZ">A to Z</option>
                  <option value="zToA">Z to A</option>
                </select>
              </div>
            </div>
          </div>

          {/* --- DISH CARD GRID --- */}
          {loading ? (
            <div
              className="d-flex justify-content-center align-items-center"
              style={{ minHeight: "50vh" }}
            >
              <div className="spinner-border text-dark" role="status">
                <span className="visually-hidden">Loading Menu...</span>
              </div>
            </div>
          ) : (
            <div className="row nk-dish-grid">
              {filteredDishes.length === 0 ? (
                <div className="col-12 text-center py-5">
                  <i className="fas fa-search-minus fa-3x text-muted mb-3 opacity-40"></i>
                  <p className="text-muted lead">
                    No dishes match your current filters.
                  </p>
                </div>
              ) : (
                displayedDishes.map((food) => (
                  <div className="col-lg-4 col-md-6 mb-4" key={food.id}>
                    <div className="card h-100 shadow-sm nk-menu-card">
                      <div className="nk-dish-img-wrap">
                        <img
                          src={getMenuPhoto(food)}
                          className="card-img-top"
                          alt={food.item_name || food.name}
                        />
                      </div>

                      <div className="card-body bg-white">
                        <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
                          <h5 className="card-title fw-bold text-dark mb-0">
                            {food.item_name || food.name}
                          </h5>
                          <div className="d-flex flex-column align-items-end gap-1">
                            <span className="badge bg-light text-secondary border border-light small font-monospace nk-dish-badge">
                              {food.category_name || "Gourmet"}
                            </span>
                            <span
                              className="badge small text-uppercase"
                              style={{ backgroundColor: '#fca311', color: '#14213d' }}
                            >
                              {food.meal_type || 'lunch'}
                            </span>
                          </div>
                        </div>

                        <div className="nk-card-footer">
                          <p className="card-text nk-menu-price">
                            KSh {Number(food.price || 0).toFixed(0)}
                          </p>

                          {(food.is_available ?? true) ? (
                            <Link
                              to={`/food/${food.id}`}
                              className="btn nk-menu-order-btn w-100 fw-bold py-2"
                            >
                              <i className="fas fa-shopping-basket me-2"></i>
                              Order Now
                            </Link>
                          ) : (
                            <div title="This Food Item is Currently Unavailable.">
                              <button
                                className="btn btn-outline-secondary w-100 fw-bold py-2"
                                disabled
                                style={{ borderRadius: "6px" }}
                              >
                                <i className="fas fa-times-circle me-2"></i>
                                Currently Unavailable
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* --- PAGINATION LINK CONTAINER PANEL (same as food-menu) --- */}
          {!loading && totalPages > 0 && (
            <div className="mt-4 pb-4 text-center">
              <nav>
                <ul className="pagination justify-content-center shadow-sm d-inline-flex">
                  <li
                    className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
                  >
                    <button
                      className="page-link text-dark fw-bold"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                      }
                    >
                      Previous
                    </button>
                  </li>
                  <li className="page-item disabled">
                    <span className="page-link text-dark fw-bold">
                      Page {currentPage} of {totalPages}
                    </span>
                  </li>
                  <li
                    className={`page-item ${
                      currentPage === totalPages ? "disabled" : ""
                    }`}
                  >
                    <button
                      className="page-link text-dark fw-bold"
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                      }
                    >
                      Next
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
      </div>
    </UserDashboardLayout>
  );
};

export default UserDashboard;
