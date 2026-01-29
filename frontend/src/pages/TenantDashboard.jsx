import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/Dashboard.css";

const TenantDashboard = () => {
  const [agreements, setAgreements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const tenant = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (tenant && token) fetchAgreements();
  }, []);

  const fetchAgreements = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/tenant/my-agreements", {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Fetched agreements:", res.data);
      setAgreements(res.data);
    } catch (err) {
      console.error("Fetch Agreements Error:", err.response?.data || err.message);
      setError("Failed to fetch agreements. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (id) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/tenant/agreements/download/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Rental-Agreement-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Download PDF Error:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Failed to download PDF");
    }
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2>Tenant Dashboard</h2>
        <ul>
          <li>My Agreements</li>
          <li>Profile</li>
          <li>Support</li>
        </ul>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <h1>Welcome, {tenant?.name || "Tenant"}</h1>

        <section className="agreements-section">
          <h2>My Agreements</h2>

          {loading ? (
            <p>Loading agreements...</p>
          ) : error ? (
            <p className="error">{error}</p>
          ) : agreements.length === 0 ? (
            <p>No agreements found.</p>
          ) : (
            <div className="agreements-grid">
              {agreements.map((a) => (
                <div key={a.id} className="agreement-card">
                  <h3>{a.property_name || "Unnamed Property"}</h3>
                  <p><strong>Location:</strong> {a.location || "N/A"}</p>
                  <p><strong>Rent:</strong> ₹{a.rent}</p>
                  <p><strong>Landlord:</strong> {a.landlord_name} ({a.landlord_email})</p>
                  <p><strong>Status:</strong> {a.status}</p>
                  <p><strong>Start Date:</strong> {a.start_date}</p>
                  <p><strong>End Date:</strong> {a.end_date}</p>
                  <p><strong>Terms:</strong> {a.terms}</p>

                  {a.file_path ? (
  <a
    href={`http://localhost:5000${a.file_path}`}
    target="_blank"
    rel="noreferrer"
    className="view-btn"
  >
    View Agreement PDF
  </a>
) : (
  <p className="pending-text">PDF not available yet</p>
)}

                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default TenantDashboard;
