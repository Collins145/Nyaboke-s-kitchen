import React from "react";
import { Link } from "react-router-dom";
import {
  FaShoppingCart,
  FaCheckCircle,
  FaClock,
  FaLeaf,
  FaUsers,
  FaHeart,
  FaMobileAlt,
  FaTruck,
  FaConciergeBell,
  FaCalendarAlt,
  FaGift,
  FaRedoAlt,
  FaComments,
  FaSlidersH,
} from "react-icons/fa";
import PublicLayout from "../components/PublicLayout";
import "../styles/infoPages.css";

const services = [
  {
    icon: <FaShoppingCart />,
    image: "/images/step3.jpg",
    title: "Food Ordering and Delivery",
    description:
      "Browse the menu, order your favourite meals and have them delivered to your preferred location.",
    features: [
      "Online food ordering",
      "Home and office delivery",
      "Scheduled and advance orders",
      "Takeaway and pickup",
      "Group and family meal orders",
    ],
    linkLabel: "Order now",
    linkTo: "/food-menu",
  },
  {
    icon: <FaCalendarAlt />,
    image: "/images/cand2.jpg",
    title: "Catering and Event Services",
    description:
      "Full food service for special occasions, meetings and gatherings — big or small.",
    features: [
      "Wedding and engagement catering",
      "Birthday party catering",
      "Corporate meetings and office lunches",
      "Family gatherings and celebrations",
      "Graduation and social events",
      "Custom catering packages",
    ],
    linkLabel: "Enquire about catering",
    linkTo: "/contact-us",
  },
  {
    icon: <FaRedoAlt />,
    image: "/images/cand1.jpg",
    title: "Meal Plans and Subscriptions",
    description:
      "Plan your meals ahead instead of ordering every day, and save while you're at it.",
    features: [
      "Daily meal packages",
      "Weekly meal subscriptions",
      "Monthly meal packages",
      "Office lunch subscriptions",
      "Family meal packages",
      "Custom meal plans based on your preferences",
    ],
    linkLabel: "Ask about a plan",
    linkTo: "/contact-us",
  },
  {
    icon: <FaGift />,
    image: "/images/b5.png",
    title: "Special Meal Packages",
    description:
      "Attractive meal bundles for different occasions and every kind of appetite.",
    features: [
      "Breakfast packages",
      "Lunch and dinner combos",
      "Family sharing platters",
      "Couple meal packages",
      "Weekend specials",
      "Festive and holiday packages",
      "Surprise meal and gift packages",
    ],
    linkLabel: "See the menu",
    linkTo: "/food-menu",
  },
  {
    icon: <FaSlidersH />,
    image: "/images/step1.jpg",
    title: "Personalised Food Experiences",
    description:
      "Make every order yours — personalise your meals exactly the way you like them.",
    features: [
      "Custom meal requests",
      "Portion-size selection",
      "Choice of side dishes",
      "Spice-level preferences",
      "Dietary preference requests",
      "Special occasion meal arrangements",
    ],
    linkLabel: "Start personalising",
    linkTo: "/food-menu",
  },
  {
    icon: <FaComments />,
    image: "/images/step2.jpg",
    title: "Customer Experience and Support",
    description:
      "Reliable communication and convenient services that keep you coming back.",
    features: [
      "Order tracking and notifications",
      "M-PESA payment convenience",
      "Customer support and enquiries",
      "Customer feedback and reviews",
      "Loyalty and rewards programme",
      "Special offers and discounts",
      "Repeat-order convenience",
    ],
    linkLabel: "Track your order",
    linkTo: "/track-order",
  },
];

const serviceHighlights = [
  {
    icon: <FaClock />,
    title: "Fresh, on time",
    text: "Meals prepared fresh and delivered promptly.",
  },
  {
    icon: <FaLeaf />,
    title: "Quality ingredients",
    text: "We cook with fresh, locally sourced produce.",
  },
  {
    icon: <FaUsers />,
    title: "For everyone",
    text: "Individual meals, family packs and group orders.",
  },
  {
    icon: <FaHeart />,
    title: "Made with care",
    text: "Home-style cooking, just like mother made it.",
  },
];

const howItWorks = [
  {
    icon: <FaMobileAlt />,
    step: "01",
    title: "Choose your meal",
    text: "Browse our menu of freshly prepared Kenyan favourites and pick what you fancy.",
  },
  {
    icon: <FaShoppingCart />,
    step: "02",
    title: "Place your order",
    text: "Add it to your cart and check out in a few simple, secure steps.",
  },
  {
    icon: <FaTruck />,
    step: "03",
    title: "We deliver",
    text: "Our team prepares your meal fresh and brings it straight to your door.",
  },
  {
    icon: <FaConciergeBell />,
    step: "04",
    title: "Enjoy & track",
    text: "Follow your order status updates and enjoy every bite. Karibu tena!",
  },
];

const stats = [
  { value: "6", label: "Core services" },
  { value: "30+", label: "Dishes on the menu" },
  { value: "4.8★", label: "Customer rating" },
  { value: "7 days", label: "Open every week" },
];

const Services = () => (
  <PublicLayout>
    <main className="nk-info-page">
      <section className="nk-info-hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="nk-info-eyebrow">OUR SERVICES</span>
              <h1>From our kitchen to your table.</h1>
              <p>
                Ordering, delivery, catering, meal plans and more — everything
                Nyaboke's Kitchen can do for you, all in one place.
              </p>
              <Link to="/food-menu" className="nk-btn-orange">
                Order a meal
              </Link>
            </div>
            <div className="col-lg-6">
              <img
                className="nk-info-hero-image"
                src="/images/cand1.jpg"
                alt="A colourful freshly prepared meal"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="nk-services-strip">
        <div className="container">
          <div className="row g-4">
            {serviceHighlights.map((item) => (
              <div className="col-6 col-lg-3" key={item.title}>
                <div className="nk-service-strip-item">
                  <span className="nk-service-strip-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="nk-info-section" id="services-offered">
        <div className="container">
          <div className="nk-info-section-heading">
            <span className="nk-info-eyebrow">WHAT WE OFFER</span>
            <h2>Six services, one delicious promise.</h2>
            <p>
              From a single lunch order to a full wedding spread — everything we
              offer, listed in full.
            </p>
          </div>

          <div className="nk-services-grid">
            {services.map((service, index) => (
              <article className="nk-service-card" key={service.title}>
                <div className="nk-service-card-media">
                  <img src={service.image} alt={service.title} loading="lazy" />
                  <span className="nk-service-card-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="nk-service-card-badge" aria-hidden="true">
                    {service.icon}
                  </span>
                </div>
                <div className="nk-service-card-body">
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <ul className="nk-service-card-features">
                    {service.features.map((feature) => (
                      <li key={feature}>
                        <FaCheckCircle aria-hidden="true" /> {feature}
                      </li>
                    ))}
                  </ul>
                  <Link to={service.linkTo} className="nk-service-card-link">
                    {service.linkLabel} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="nk-services-stats">
        <div className="container">
          <div className="row g-4 text-center">
            {stats.map((stat) => (
              <div className="col-6 col-lg-3" key={stat.label}>
                <div className="nk-services-stat">
                  <span className="nk-services-stat-value">{stat.value}</span>
                  <span className="nk-services-stat-label">{stat.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="nk-info-section nk-services-process">
        <div className="container">
          <div className="nk-info-section-heading">
            <span className="nk-info-eyebrow">HOW IT WORKS</span>
            <h2>Four simple steps to your meal.</h2>
          </div>
          <div className="row g-4">
            {howItWorks.map((step) => (
              <div className="col-md-6 col-lg-3" key={step.step}>
                <article className="nk-service-step h-100">
                  <span className="nk-service-step-number">{step.step}</span>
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

      <section className="nk-info-cta-wrap">
        <div className="container">
          <div className="nk-info-cta">
            <div>
              <span className="nk-info-eyebrow">NEED A HAND?</span>
              <h2>We're happy to help.</h2>
              <p>
                Have a question or a special request? Send our team a message.
              </p>
            </div>
            <Link to="/contact-us" className="nk-btn-orange">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </main>
  </PublicLayout>
);

export default Services;
