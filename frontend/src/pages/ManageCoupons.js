import React, { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { adminFetch } from "../adminApi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API = "https://parampara-and-palms.onrender.com/api";

const ManageCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({
    code: "",
    discount_type: "percent",
    discount_value: "",
    min_order_amount: "",
    expiry_date: "",
    usage_limit: "",
  });

  const load = () => {
    adminFetch(`${API}/manage-coupons/`)
      .then((res) => res.json())
      .then((data) => setCoupons(Array.isArray(data) ? data : []))
      .catch(() => toast.error("Could not load coupons"));
  };

  useEffect(load, []);

  const addCoupon = (e) => {
    e.preventDefault();
    adminFetch(`${API}/manage-coupons/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.message && data.message.includes("created")) {
          toast.success(data.message);
          setForm({
            code: "",
            discount_type: "percent",
            discount_value: "",
            min_order_amount: "",
            expiry_date: "",
            usage_limit: "",
          });
          load();
        } else {
          toast.error(data.message || "Could not create coupon");
        }
      })
      .catch(() => toast.error("Could not create coupon"));
  };

  const toggleActive = (c) => {
    adminFetch(`${API}/manage-coupons/${c.id}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: c.is_active ? "false" : "true" }),
    })
      .then(() => load())
      .catch(() => toast.error("Update failed"));
  };

  const deleteCoupon = (id) => {
    if (!window.confirm("Delete this coupon?")) return;
    adminFetch(`${API}/manage-coupons/${id}/`, { method: "DELETE" })
      .then(() => {
        toast.success("Coupon deleted");
        load();
      })
      .catch(() => toast.error("Delete failed"));
  };

  const setField = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <AdminLayout>
      <ToastContainer position="bottom-center" theme="colored" />
      <div className="container-fluid py-2" style={{ minHeight: "80vh" }}>
        <h3 className="text-center text-dark mb-4">
          <i className="fas fa-tags me-1"></i>Discount Coupons
        </h3>

        <form
          onSubmit={addCoupon}
          className="row g-2 mb-4 justify-content-center"
        >
          <div className="col-md-2">
            <input
              className="form-control"
              name="code"
              placeholder="CODE"
              value={form.code}
              onChange={setField}
              required
            />
          </div>
          <div className="col-md-2">
            <select
              className="form-control"
              name="discount_type"
              value={form.discount_type}
              onChange={setField}
            >
              <option value="percent">Percentage (%)</option>
              <option value="flat">Flat (KSh)</option>
            </select>
          </div>
          <div className="col-md-2">
            <input
              className="form-control"
              name="discount_value"
              type="number"
              step="0.01"
              min="0"
              placeholder="Value"
              value={form.discount_value}
              onChange={setField}
              required
            />
          </div>
          <div className="col-md-2">
            <input
              className="form-control"
              name="min_order_amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="Min order (KSh)"
              value={form.min_order_amount}
              onChange={setField}
            />
          </div>
          <div className="col-md-2">
            <input
              className="form-control"
              name="expiry_date"
              type="date"
              value={form.expiry_date}
              onChange={setField}
            />
          </div>
          <div className="col-md-1">
            <input
              className="form-control"
              name="usage_limit"
              type="number"
              min="0"
              placeholder="Limit"
              value={form.usage_limit}
              onChange={setField}
            />
          </div>
          <div className="col-md-12 text-center mt-2">
            <button className="btn btn-dark px-4" type="submit">
              Create Coupon
            </button>
          </div>
        </form>

        <div className="table-responsive shadow-sm rounded-3">
          <table className="table table-bordered table-striped table-hover mb-0">
            <thead className="table-dark">
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Min Order</th>
                <th>Expiry</th>
                <th>Used</th>
                <th className="text-center">Active</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center text-muted py-4">
                    No coupons yet — create your first above.
                  </td>
                </tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id}>
                    <td className="fw-bold">{c.code}</td>
                    <td>
                      {c.discount_type === "percent"
                        ? `${c.discount_value}%`
                        : `KSh ${c.discount_value}`}
                    </td>
                    <td>KSh {c.min_order_amount}</td>
                    <td>{c.expiry_date || "—"}</td>
                    <td>
                      {c.times_used}
                      {c.usage_limit ? ` / ${c.usage_limit}` : ""}
                    </td>
                    <td className="text-center">
                      <button
                        className={`btn btn-sm ${c.is_active ? "btn-success" : "btn-secondary"}`}
                        onClick={() => toggleActive(c)}
                      >
                        {c.is_active ? "Active" : "Off"}
                      </button>
                    </td>
                    <td className="text-center">
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteCoupon(c.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ManageCoupons;
