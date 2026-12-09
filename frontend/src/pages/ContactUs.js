import React, { useState } from "react";
import PublicLayout from "../components/PublicLayout";
import {
  FaEnvelope,
  FaUser,
  FaTag,
  FaPaperPlane,
  FaComments,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaShieldAlt,
} from "react-icons/fa";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import API from "../api";

const ContactUs = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null });
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Please enter your name.";
    if (!form.email.trim()) errs.email = "Please enter your email.";
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim()))
      errs.email = "Please enter a valid email address.";
    if (!form.subject.trim()) errs.subject = "Please enter a subject.";
    if (!form.message.trim()) errs.message = "Please enter your message.";
    else if (form.message.trim().length < 10)
      errs.message = "Message must be at least 10 characters.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSending(true);
    try {
      const response = await API.post("/contact/", {
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      toast.success(response.data.message || "Message sent successfully!");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      const msg =
        error.response?.data?.error ||
        error.response?.data?.detail ||
        "Network error. Please try again.";
      toast.error(msg);
    } finally {
      setSending(false);
    }
  };

  const inputStyle = {
    backgroundColor: "#fff",
    color: "#14213d",
    borderColor: "#dee2e6",
  };

  return (
    <PublicLayout>
      <ToastContainer position="top-right" autoClose={3000} theme="light" />

      <section
        className="py-5"
        style={{
          backgroundImage:
            "linear-gradient(rgba(20, 33, 61, 0.72), rgba(20, 33, 61, 0.72)), url('/images/cand1.jpg')",
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        <div className="container">
          <div className="bg-white text-dark rounded-4 shadow-lg p-3 p-md-5">
            <h3
              className="fw-bold mb-1 d-flex align-items-center text-center justify-content-center"
              style={{ color: "#14213d" }}
            >
              <FaComments className="me-2" size={24} style={{ color: "#fca311" }} />{" "}
              Contact Us
            </h3>
            <p className="text-center text-muted mb-4">
              Have a question, feedback or special request? Send us a message and
              we'll get back to you.
            </p>

            <div className="row justify-content-center">
          {/* Contact info cards */}
          <div className="col-md-4 mb-4">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-body">
                <h5 className="fw-bold mb-3" style={{ color: "#14213d" }}>
                  Reach Us
                </h5>
                <p className="mb-3 d-flex align-items-center">
                  <FaPhoneAlt className="me-2" style={{ color: "#fca311" }} />
                  <span>+254 700 000 000</span>
                </p>
                <p className="mb-3 d-flex align-items-center">
                  <FaEnvelope className="me-2" style={{ color: "#fca311" }} />
                  <span>info@nyabokeskitchen.com</span>
                </p>
                <p className="mb-0 d-flex align-items-center">
                  <FaMapMarkerAlt
                    className="me-2"
                    style={{ color: "#fca311" }}
                  />
                  <span>Kisii, Kenya</span>
                </p>
                <hr />
                <p className="small text-muted mb-0 d-flex align-items-center">
                  <FaShieldAlt className="me-2 text-success" />
                  Your message is sent securely to our team.
                </p>
              </div>
            </div>
          </div>

          {/* Contact form */}
          <div className="col-md-8 mb-4">
            <div className="card shadow-sm border-0">
              <div className="card-body">
                <form onSubmit={handleSubmit} noValidate>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label
                        htmlFor="contact-name"
                        className="form-label fw-bold"
                        style={{ color: "#14213d" }}
                      >
                        <FaUser className="me-1" style={{ color: "#fca311" }} />{" "}
                        Full Name
                      </label>
                      <input
                        type="text"
                        id="contact-name"
                        name="name"
                        className={`form-control bg-white text-dark ${errors.name ? "is-invalid" : ""}`}
                        placeholder="Your full name"
                        maxLength={100}
                        autoComplete="name"
                        required
                        value={form.name}
                        onChange={handleChange}
                        style={inputStyle}
                      />
                      {errors.name && (
                        <div className="invalid-feedback">{errors.name}</div>
                      )}
                    </div>

                    <div className="col-md-6 mb-3">
                      <label
                        htmlFor="contact-email"
                        className="form-label fw-bold"
                        style={{ color: "#14213d" }}
                      >
                        <FaEnvelope
                          className="me-1"
                          style={{ color: "#fca311" }}
                        />{" "}
                        Email Address
                      </label>
                      <input
                        type="email"
                        id="contact-email"
                        name="email"
                        className={`form-control bg-white text-dark ${errors.email ? "is-invalid" : ""}`}
                        placeholder="you@example.com"
                        maxLength={254}
                        autoComplete="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        style={inputStyle}
                      />
                      {errors.email && (
                        <div className="invalid-feedback">{errors.email}</div>
                      )}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label
                      htmlFor="contact-subject"
                      className="form-label fw-bold"
                      style={{ color: "#14213d" }}
                    >
                      <FaTag className="me-1" style={{ color: "#fca311" }} />{" "}
                      Subject
                    </label>
                    <input
                      type="text"
                      id="contact-subject"
                      name="subject"
                      className={`form-control bg-white text-dark ${errors.subject ? "is-invalid" : ""}`}
                      placeholder="What is your message about?"
                      maxLength={200}
                      required
                      value={form.subject}
                      onChange={handleChange}
                      style={inputStyle}
                    />
                    {errors.subject && (
                      <div className="invalid-feedback">{errors.subject}</div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label
                      htmlFor="contact-message"
                      className="form-label fw-bold"
                      style={{ color: "#14213d" }}
                    >
                      <FaComments
                        className="me-1"
                        style={{ color: "#fca311" }}
                      />{" "}
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      className={`form-control bg-white text-dark ${errors.message ? "is-invalid" : ""}`}
                      placeholder="Write your message here... (min 10 characters)"
                      maxLength={2000}
                      required
                      value={form.message}
                      onChange={handleChange}
                      style={inputStyle}
                    />
                    {errors.message && (
                      <div className="invalid-feedback">{errors.message}</div>
                    )}
                    <div className="text-muted small mt-1">
                      {form.message.length}/2000 characters
                    </div>
                  </div>

                  <div className="d-grid">
                    <button
                      type="submit"
                      className="btn fw-bold text-white"
                      style={{ backgroundColor: "#14213d" }}
                      disabled={sending}
                    >
                      {sending ? (
                        <>
                          <span
                            className="spinner-border spinner-border-sm me-2"
                            role="status"
                            aria-hidden="true"
                          ></span>
                          Sending...
                        </>
                      ) : (
                        <>
                          <FaPaperPlane
                            className="me-2"
                            style={{ color: "#fca311" }}
                          />{" "}
                          Send Message
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
      </section>
    </PublicLayout>
  );
};

export default ContactUs;
