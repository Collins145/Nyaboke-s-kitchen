import React, { useEffect, useState } from "react";
import PublicLayout from "../components/PublicLayout";
import "../styles/home.css";
import { Link } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const Home = () => {
  const [weekPicks, setWeekPicks] = useState([]);
  const [weekPicksLoading, setWeekPicksLoading] = useState(true);
  const [festiveMode, setFestiveMode] = useState(false);
  const [featured, setFeatured] = useState([]);

  // Featured dishes picked by the kitchen (admin-toggleable in the dashboard)
  useEffect(() => {
    fetch("https://parampara-and-palms.onrender.com/api/featured-food/")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setFeatured(Array.isArray(data) ? data.slice(0, 6) : []))
      .catch(() => setFeatured([]));
  }, []);

  // Weekly "Popular this week" dishes from TheMealDB (free API, no key needed)
  // Lineup rotates by ISO week number so the same set shows all week,
  // then changes the following week.
  useEffect(() => {
    const now = new Date();
    const target = new Date(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()),
    );
    const dayNum = target.getUTCDay() || 7;
    target.setUTCDate(target.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((target - yearStart) / 86400000 + 1) / 7);

    const isDecember = now.getMonth() === 11;
    setFestiveMode(isDecember);
    const searches = isDecember
      ? ["goat", "lamb", "roast", "chicken", "beef", "cake"]
      : ["pilau", "chicken", "curry", "soup", "stew", "rice"];
    const startIdx = (weekNo - 1) % searches.length;

    const fetchWeekPicks = async () => {
      try {
        const results = [];
        const seen = new Set();
        for (let i = 0; results.length < 6 && i < searches.length * 2; i++) {
          const term = searches[(startIdx + i) % searches.length];
          const res = await fetch(
            `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(term)}`,
          );
          const data = await res.json();
          const meals = data.meals || [];
          const offset = weekNo % Math.max(meals.length, 1);
          for (let j = 0; j < meals.length && results.length < 6; j++) {
            const meal = meals[(offset + j) % meals.length];
            if (!seen.has(meal.idMeal)) {
              seen.add(meal.idMeal);
              results.push({
                img: meal.strMealThumb,
                title: meal.strMeal,
                desc: isDecember
                  ? `${meal.strArea || "Home"}-style ${meal.strCategory || "dish"} — perfect for the December festivities.`
                  : `${meal.strArea || "Home"}-style ${meal.strCategory || "dish"} — a customer favourite this week.`,
                price: `KSh ${300 + ((parseInt(meal.idMeal, 10) + weekNo) % 4) * 50}`,
              });
            }
          }
        }
        setWeekPicks(results);
      } catch (err) {
        console.error("Error loading weekly picks:", err);
      } finally {
        setWeekPicksLoading(false);
      }
    };
    fetchWeekPicks();
  }, []);

  return (
    <PublicLayout>
      <ToastContainer position="top-right" autoClose={3000} theme="light" />

      {/* Hero Header Banner */}
      <section className="nk-hero">
        <div className="nk-hero-inner">
          <div className="nk-hero-copy">
            <span className="nk-hero-badge">Freshly made in Kisumu</span>
            <h1 className="nk-hero-title">
              Home-style
              <br />
              meals,
              <span style={{ color: "#fca311" }}> delivered hot.</span>
            </h1>
            <p className="nk-hero-sub">
              Honest Kenyan food, cooked with love. Order in minutes, pay
              securely with M-PESA, and we'll take care of the rest.
            </p>
            <div className="nk-hero-actions">
              <Link to="/food-menu" className="nk-btn-orange">
                Order now
              </Link>
              <Link to="/" className="nk-btn-plain">
                Our kitchen
              </Link>
            </div>
          </div>
          <div className="nk-hero-art">
            <img src="/images/hero_small.png" alt="Home cooked Kenyan meal" />
          </div>
        </div>
      </section>

      {/* How it works — ordering with Nyaboke's Kitchen */}
      <section className="nk-how-it-works">
        <div className="container">
          <div className="nk-how-head">
            <span className="nk-how-eyebrow">Ordering made easy</span>
            <h2>From our kitchen to your table in three steps</h2>
            <p>
              No queues, no phone calls, no guesswork — just good, honest food
              whenever you want it.
            </p>
          </div>
          <div className="nk-how-steps">
            {[
              {
                icon: "fa-utensils",
                title: "1. Pick your meal",
                desc: "Browse the menu and choose from pilau, ugali, stews, chapati and more — all cooked fresh on the day.",
              },
              {
                icon: "fa-mobile-alt",
                title: "2. Order & pay",
                desc: "Add your meals to the basket and check out in seconds with secure M-PESA. No hidden charges.",
              },
              {
                icon: "fa-motorcycle",
                title: "3. We deliver hot",
                desc: "Our riders bring your food straight to your door, still steaming — wherever you are in town.",
              },
            ].map((step, index) => (
              <div className="nk-how-step" key={index}>
                <div className="nk-how-icon">
                  <i className={`fas ${step.icon}`}></i>
                </div>
                <h5>{step.title}</h5>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
          <div className="nk-how-quote">
            <p className="nk-how-quote-text">
              “The pilau tastes exactly like my mother's — I order every Friday
              and it always arrives hot.”
            </p>
            <p className="nk-how-quote-author">— Amina O., regular customer</p>
          </div>
        </div>
      </section>

      {/* 100% / What we serve section */}
      <section className="nk-stats-section">
        <div className="nk-stats-inner">
          <div className="nk-stats-card">
            <span className="nk-stats-number">100%</span>
            <p>Home cooked meals, made fresh every single day.</p>
            <Link to="/food-menu" className="nk-btn-orange">
              See the menu
            </Link>
          </div>
          <div className="nk-stats-right">
            <div className="nk-stats-heading">
              <span>Why you'll love us</span>
              <h2>Great food, served with a smile</h2>
            </div>
            <div className="nk-stats-cards">
              {[
                {
                  img: "/images/cand1.jpg",
                  title: "Fresh daily ingredients",
                  desc: "Every meal is cooked with the freshest market produce.",
                },
                {
                  img: "/images/cand2.jpg",
                  title: "Quick delivery",
                  desc: "Hot food delivered to your doorstep in minutes.",
                },
                {
                  img: "/images/cand1.jpg",
                  title: "Great taste, fair price",
                  desc: "Generous portions at prices you can feel good about.",
                },
                {
                  img: "/images/cand2.jpg",
                  title: "Made with love",
                  desc: "Real home-style cooking, just like mum used to make.",
                },
              ].map((item, index) => (
                <div className="nk-stats-card-item" key={index}>
                  <img src={item.img} alt={item.title} />
                  <div>
                    <h5>{item.title}</h5>
                    <p>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured dishes — hand-picked by the kitchen */}
      {featured.length > 0 && (
        <section className="nk-craving" style={{ background: "#fff" }}>
          <div className="container">
            <div className="nk-craving-head">
              <span className="nk-craving-badge">⭐ Kitchen favourites</span>
              <h2>Featured right now at Nyaboke's</h2>
              <p>
                Hand-picked by our kitchen — these are flying off the stove.
              </p>
            </div>
            <div className="nk-craving-cards">
              {featured.map((dish) => (
                <div className="nk-craving-card" key={dish.id}>
                  <img
                    src={
                      dish.image?.startsWith("http")
                        ? dish.image
                        : `https://parampara-and-palms.onrender.com${dish.image}`
                    }
                    alt={dish.item_name}
                    loading="lazy"
                  />
                  <div className="nk-craving-card-body">
                    <h5>{dish.item_name}</h5>
                    <p>{dish.description}</p>
                    <span className="nk-craving-price">KSh {dish.price}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Weekly picks section */}
      <section className="nk-craving">
        <div className="container">
          <div className="nk-craving-head">
            <span className="nk-craving-badge">
              {festiveMode ? "🎄 December festive picks" : "Popular this week"}
            </span>
            <h2>
              {festiveMode
                ? "Feast together — dishes made for the season"
                : "Dishes our customers keep coming back for"}
            </h2>
            <p>
              {festiveMode
                ? "Celebration specials for your December table — nyama choma vibes, roast feasts and festive treats."
                : "A taste of the kitchen — see what's hot right now at Nyaboke's."}
            </p>
          </div>
          <div className="nk-craving-cards">
            {weekPicks.length === 0 && weekPicksLoading && (
              <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>
                Loading this week's favourites…
              </p>
            )}
            {weekPicks.map((dish, idx) => (
              <div className="nk-craving-card" key={dish.title}>
                <img
                  src={dish.img}
                  alt={dish.title}
                  loading="eager"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = `/images/Home${(idx % 3) + 1}.png`;
                  }}
                />
                <div className="nk-craving-card-body">
                  <h5>{dish.title}</h5>
                  <p>{dish.desc}</p>
                  <span className="nk-craving-price">{dish.price}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="nk-cta-banner">
        <div className="nk-cta-inner">
          <h2>Ready to Taste Home-Cooked Goodness?</h2>
          <p>Order now and enjoy fresh meals from Nyaboke's Kitchen.</p>
          <Link to="/food-menu" className="nk-btn-orange">
            Explore The Menu
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
};

export default Home;
