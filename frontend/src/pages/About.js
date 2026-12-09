import React from "react";
import { Link } from "react-router-dom";
import {
  FaHeart,
  FaLeaf,
  FaUtensils,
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
              <Link to="/food-menu" className="nk-btn-orange">
                Explore the menu
              </Link>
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

      <section className="nk-info-cta-wrap">
        <div className="container">
          <div className="nk-info-cta">
            <div>
              <span className="nk-info-eyebrow">A TASTE OF HOME</span>
              <h2>Find your next favourite meal.</h2>
              <p>Browse our menu and let us take care of the cooking.</p>
            </div>
            <Link to="/food-menu" className="nk-btn-orange">
              View the menu
            </Link>
          </div>
        </div>
      </section>
    </main>
  </PublicLayout>
);

export default About;
