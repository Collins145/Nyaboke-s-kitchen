import React, { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { adminFetch } from "../adminApi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API = "https://parampara-and-palms.onrender.com/api";

const ManageZones = () => {
  const [zones, setZones] = useState([]);
  const [name, setName] = useState("");
  const [fee, setFee] = useState("");

  const load = () => {
    adminFetch(`${API}/manage-zones/`)
      .then((res) => res.json())
      .then((data) => setZones(Array.isArray(data) ? data : []))
      .catch(() => toast.error("Could not load delivery zones"));
  };

  useEffect(load, []);

  const addZone = (e) => {
    e.preventDefault();
    adminFetch(`${API}/manage-zones/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, fee }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.message) {
          toast.success(data.message);
          setName("");
          setFee("");
          load();
        }
      })
      .catch(() => toast.error("Could not create zone"));
  };

  const updateFee = (id, fee) => {
    adminFetch(`${API}/manage-zones/${id}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fee }),
    })
      .then((res) => res.json())
      .then((data) => toast.success(data.message || "Updated"))
      .catch(() => toast.error("Update failed"));
  };

  const toggleActive = (zone) => {
    adminFetch(`${API}/manage-zones/${zone.id}/`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: zone.is_active ? "false" : "true" }),
    })
      .then(() => load())
      .catch(() => toast.error("Update failed"));
  };

  const deleteZone = (id) => {
    if (!window.confirm("Delete this delivery zone?")) return;
    adminFetch(`${API}/manage-zones/${id}/`, { method: "DELETE" })
      .then(() => {
        toast.success("Zone deleted");
        load();
      })
      .catch(() => toast.error("Delete failed"));
  };

  return (
    <AdminLayout>
      <ToastContainer position="bottom-center" theme="colored" />
      <div className="container-fluid py-2" style={{ minHeight: "80vh" }}>
        <h3 className="text-center text-dark mb-4">
          <i className="fas fa-truck me-1"></i>Delivery Zones & Fees
        </h3>

        <form
          onSubmit={addZone}
          className="row g-2 mb-4 justify-content-center"
        >
          <div className="col-md-4">
            <input
              className="form-control"
              placeholder="Zone name e.g. Nairobi CBD"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="col-md-2">
            <input
              className="form-control"
              type="number"
              step="0.01"
              min="0"
              placeholder="Fee (KSh)"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
              required
            />
          </div>
          <div className="col-md-2">
            <button className="btn btn-dark w-100" type="submit">
              Add Zone
            </button>
          </div>
        </form>

        <div className="table-responsive shadow-sm rounded-3">
          <table className="table table-bordered table-striped table-hover mb-0">
            <thead className="table-dark">
              <tr>
                <th>Zone</th>
                <th>Fee (KSh)</th>
                <th className="text-center">Active</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {zones.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center text-muted py-4">
                    No delivery zones yet — add your first above.
                  </td>
                </tr>
              ) : (
                zones.map((z) => (
                  <tr key={z.id}>
                    <td className="fw-bold">{z.name}</td>
                    <td>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        className="form-control form-control-sm"
                        style={{ maxWidth: 120 }}
                        defaultValue={z.fee}
                        onBlur={(e) => {
                          if (parseFloat(e.target.value) !== parseFloat(z.fee))
                            updateFee(z.id, e.target.value);
                        }}
                      />
                    </td>
                    <td className="text-center">
                      <button
                        className={`btn btn-sm ${z.is_active ? "btn-success" : "btn-secondary"}`}
                        onClick={() => toggleActive(z)}
                      >
                        {z.is_active ? "Active" : "Hidden"}
                      </button>
                    </td>
                    <td className="text-center">
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteZone(z.id)}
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

export default ManageZones;
