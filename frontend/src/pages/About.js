import React from "react";
import { Link } from "react-router-dom";
import {
  FaHeart,
  FaLeaf,
  FaUtensils,
  FaMotorcycle,
  FaUsers,
  FaHandsWash,
  FaStar,
  FaClock,
  FaSeedling,
  FaQuoteLeft,
  FaArrowRight,
} from "react-icons/fa";
import PublicLayout from "../components/PublicLayout";
import "../styles/infoPages.css";

const values = [
  {
    icon: <FaLeaf />,
    title: "Fresh ingredients",
    description:
      "We choose quality ingredients to bring out the flavour in every meal.",
  },
  {
    icon: <FaHeart />,
    title: "Made with care",
    description:
      "Every dish is prepared with the warmth and generosity of home cooking.",
  },
  {
    icon: <FaUtensils />,
    title: "Kenyan favourites",
    description:
      "Enjoy comforting, familiar flavours inspired by the food we love.",
  },
];

const stats = [
  { value: "12+", label: "Dishes on our menu" },
  { value: "45 min", label: "Average delivery time" },
  { value: "1,200+", label: "Meals served monthly" },
  { value: "4.8★", label: "Average customer rating" },
];

const storyHighlights = [
  {
    icon: <FaSeedling />,
    title: "Where we started",
    text: "Nyaboke's Kitchen began as a family kitchen in Kisumu, cooking the meals our neighbours kept coming back for.",
  },
  {
    icon: <FaHandsWash />,
    title: "How we cook",
    text: "Small batches, honest prep, and recipes passed down rather than rushed. Nothing sits under a heat lamp.",
  },
  {
    icon: <FaUsers />,
    title: "Who we cook for",
    text: "Busy families, students, and offices across the city who want a proper home-style meal without the cooking.",
  },
];

const steps = [
  {
    icon: <FaUtensils />,
    number: "01",
    title: "You order",
    text: "Pick your favourites from the menu and add them to your cart in a few taps.",
  },
  {
    icon: <FaClock />,
    number: "02",
    title: "We cook fresh",
    text: "Your meal is prepared once you order, so it arrives hot and made just for you.",
  },
  {
    icon: <FaMotorcycle />,
    number: "03",
    title: "Delivered warm",
    text: "Our riders bring it straight to your door, packed to stay hot on the way.",
  },
];

const testimonials = [
  {
    name: "Wanjiru K.",
    role: "Regular customer",
    quote:
      "The ugali and sukuma taste exactly like my grandmother's. Delivery was fast and everything was still hot.",
  },
  {
    name: "Brian O.",
    role: "Orders weekly",
    quote:
      "I order for my office every Friday. Generous portions, fair prices, and nobody has ever been disappointed.",
  },
  {
    name: "Achieng' M.",
    role: "Student, Kisumu",
    quote:
      "Being away from home, this is the closest thing to a home-cooked meal. The nyama choma is unbeatable.",
  },
];

const About = () => (
  <PublicLayout>
    <main className="nk-info-page">
      <section className="nk-info-hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="nk-info-eyebrow">ABOUT OUR KITCHEN</span>
              <h1>Good food should always feel like home.</h1>
              <p>
                Nyaboke's Kitchen brings home-style Kenyan meals to your table.
                We focus on fresh ingredients, generous portions, and simple
                ordering—so a comforting meal is never far away.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/food-menu" className="nk-btn-orange">
                  Explore the menu
                </Link>
                <Link to="/contact-us" className="nk-btn-outline-light">
                  Get in touch
                </Link>
              </div>
            </div>
            <div className="col-lg-6">
              <img
                className="nk-info-hero-image"
                src="/images/cand2.jpg"
                alt="A freshly prepared meal served with vegetables"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="nk-services-stats">
        <div className="container">
          <div className="row g-4">
            {stats.map((stat) => (
              <div className="col-6 col-md-3" key={stat.label}>
                <div className="nk-services-stat">
                  <span className="nk-services-stat-value">{stat.value}</span>
                  <span className="nk-services-stat-label">{stat.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="nk-info-section">
        <div className="container">
          <div className="nk-info-section-heading">
            <span className="nk-info-eyebrow">OUR STORY</span>
            <h2>From a family kitchen in Kisumu.</h2>
            <p>
              What started as one woman's passion for feeding her community has
              grown into a kitchen that delivers across the city—without ever
              losing the home-style touch that started it all.
            </p>
          </div>
          <div className="row g-4">
            {storyHighlights.map((item) => (
              <div className="col-md-4" key={item.title}>
                <article className="nk-info-card h-100">
                  <span className="nk-info-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="nk-info-section nk-services-process">
        <div className="container">
          <div className="nk-info-section-heading">
            <span className="nk-info-eyebrow">HOW IT WORKS</span>
            <h2>From our kitchen to your door.</h2>
            <p>
              Three simple steps stand between you and a hot, home-cooked meal.
            </p>
          </div>
          <div className="row g-4">
            {steps.map((step) => (
              <div className="col-md-4" key={step.number}>
                <article className="nk-service-step h-100">
                  <span className="nk-service-step-number" aria-hidden="true">
                    {step.number}
                  </span>
                  <span className="nk-service-step-icon" aria-hidden="true">
                    {step.icon}
                  </span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="nk-info-section">
        <div className="container">
          <div className="nk-info-section-heading">
            <span className="nk-info-eyebrow">WHAT MATTERS TO US</span>
            <h2>Honest cooking, thoughtful service.</h2>
            <p>
              We make it easy to enjoy a delicious meal, whether you're ordering
              for yourself or sharing around the table.
            </p>
          </div>
          <div className="row g-4">
            {values.map((value) => (
              <div className="col-md-4" key={value.title}>
                <article className="nk-info-card h-100">
                  <span className="nk-info-icon" aria-hidden="true">
                    {value.icon}
                  </span>
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="nk-info-section" style={{ backgroundColor: "#fff" }}>
        <div className="container">
          <div className="nk-info-section-heading">
            <span className="nk-info-eyebrow">LOVED BY OUR CUSTOMERS</span>
            <h2>Kind words from our table.</h2>
            <p>Nothing means more to us than customers who keep coming back.</p>
          </div>
          <div className="row g-4">
            {testimonials.map((t) => (
              <div className="col-md-4" key={t.name}>
                <article className="nk-info-card h-100">
                  <FaQuoteLeft
                    className="text-warning mb-3"
                    aria-hidden="true"
                  />
                  <p className="mb-4">{t.quote}</p>
                  <div className="d-flex align-items-center gap-3">
                    <span className="nk-info-icon mb-0" aria-hidden="true">
                      <FaStar />
                    </span>
                    <div>
                      <h3 className="mb-0" style={{ fontSize: "1rem" }}>
                        {t.name}
                      </h3>
                      <small className="text-muted">{t.role}</small>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="nk-info-cta-wrap">
        <div className="container">
          <div className="nk-info-cta">
            <div>
              <span className="nk-info-eyebrow">A TASTE OF HOME</span>
              <h2>Find your next favourite meal.</h2>
              <p>Browse our menu and let us take care of the cooking.</p>
            </div>
            <Link to="/food-menu" className="nk-btn-orange">
              View the menu <FaArrowRight className="ms-2" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  </PublicLayout>
);

export default About;
