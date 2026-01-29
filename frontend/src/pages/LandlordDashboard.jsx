import React, { useState, useEffect } from "react";
import axios from "axios";
import "../styles/LandlordDashboard.css";

const LandlordDashboard = () => {
  const [properties, setProperties] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [formData, setFormData] = useState({ property_name: "", location: "", rent: "" });
  const [agreementData, setAgreementData] = useState({
    property_id: "",
    tenant_id: "",
    start_date: "",
    end_date: "",
    terms: ""
  });
  const [consultationData, setConsultationData] = useState({
    lawyer_email: "",
    topic: "",
    message: ""
  });

  const landlord = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchProperties();
    fetchAgreements();
    fetchConsultations();
  }, []);

  const fetchProperties = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/landlord/properties/${landlord.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProperties(res.data);
    } catch (err) {
      console.error("Fetch Properties Error:", err.response?.data || err.message);
    }
  };

const fetchAgreements = async () => {
  try {
    const res = await axios.get("http://localhost:5000/api/landlord/agreements", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = res.data.data || res.data;
    setAgreements(data);
  } catch (err) {
    console.error("Fetch Agreements Error:", err.response?.data || err.message);
  }
};



  const fetchConsultations = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/landlord/consultations/${landlord.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConsultations(res.data);
    } catch (err) {
      console.error("Fetch Consultations Error:", err.response?.data || err.message);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleAgreementChange = (e) => setAgreementData({ ...agreementData, [e.target.name]: e.target.value });
  const handleConsultChange = (e) => setConsultationData({ ...consultationData, [e.target.name]: e.target.value });

  const handleAddProperty = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/landlord/property", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("✅ Property added successfully!");
      setFormData({ property_name: "", location: "", rent: "" });
      fetchProperties();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add property");
    }
  };

  const handleCreateAgreement = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/landlord/agreement", agreementData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("📝 Agreement sent for lawyer verification!");
      setAgreementData({ property_id: "", tenant_id: "", start_date: "", end_date: "", terms: "" });
      fetchAgreements();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create agreement");
    }
  };

  const handleConsultation = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/landlord/consultation", {
        ...consultationData,
        landlord_email: landlord.email,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("💬 Consultation request sent to lawyer!");
      setConsultationData({ lawyer_email: "", topic: "", message: "" });
      fetchConsultations();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send consultation");
    }
  };

  return (
    <div className="dashboard-container">
      <aside className="sidebar">
        <h2>Landlord Dashboard</h2>
      </aside>

      <main className="main-content">
        <h1>Welcome, {landlord.name}</h1>

        {/* Add Property */}
        <section className="form-section">
          <h2>Add Property</h2>
          <form onSubmit={handleAddProperty}>
            <input type="text" name="property_name" placeholder="Property Name" value={formData.property_name} onChange={handleChange} required />
            <input type="text" name="location" placeholder="Location" value={formData.location} onChange={handleChange} required />
            <input type="number" name="rent" placeholder="Rent" value={formData.rent} onChange={handleChange} required />
            <button type="submit">Add Property</button>
          </form>
        </section>

        {/* Create Agreement */}
        <section className="form-section">
          <h2>Create Agreement</h2>
          <form onSubmit={handleCreateAgreement}>
            <select name="property_id" value={agreementData.property_id} onChange={handleAgreementChange} required>
              <option value="">Select Property</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>{p.property_name}</option>
              ))}
            </select>
            <input type="number" name="tenant_id" placeholder="Tenant ID" value={agreementData.tenant_id} onChange={handleAgreementChange} required />
            <input type="date" name="start_date" value={agreementData.start_date} onChange={handleAgreementChange} required />
            <input type="date" name="end_date" value={agreementData.end_date} onChange={handleAgreementChange} required />
            <textarea name="terms" placeholder="Agreement Terms" value={agreementData.terms} onChange={handleAgreementChange} required />
            <button type="submit">Create Agreement</button>
          </form>
        </section>

        {/* Request Consultation */}
        <section className="form-section">
          <h2>Consult Lawyer</h2>
          <form onSubmit={handleConsultation}>
            <input type="email" name="lawyer_email" placeholder="Lawyer Email" value={consultationData.lawyer_email} onChange={handleConsultChange} required />
            <input type="text" name="topic" placeholder="Consultation Topic" value={consultationData.topic} onChange={handleConsultChange} required />
            <textarea name="message" placeholder="Message / Query" value={consultationData.message} onChange={handleConsultChange} required />
            <button type="submit">Request Consultation</button>
          </form>
        </section>

        {/* Show My Properties */}
        <section>
          <h2>My Properties</h2>
          {properties.length === 0 ? (
            <p>No properties added yet.</p>
          ) : (
            properties.map((p) => (
              <div key={p.id} className="property-card">
                <h3>{p.property_name}</h3>
                <p>📍 {p.location}</p>
                <p>💰 Rent: ₹{p.rent}</p>
              </div>
            ))
          )}
        </section>

        {/* Agreements */}
        {/* Agreements */}
<section>
  <h2>My Agreements</h2>
  {agreements.length > 0 ? (
    agreements.map((a) => (
      <div key={a.id} className="agreement-card">
        <h4>{a.property_title}</h4>
        <p><strong>Tenant:</strong> {a.tenant_name} ({a.tenant_email})</p>
        <p><strong>Status:</strong> {a.status}</p>
        <p><strong>Location:</strong> {a.location}</p>
        <p><strong>Rent:</strong> ₹{a.rent}</p>
        <p><strong>Terms:</strong> {a.terms}</p>

        {a.status === "Approved" ? (
          <>
            <p className="approved">✅ Approved by Lawyer</p>
            {a.file_path && (
              <a
                href={`http://localhost:5000${a.file_path}`}
                target="_blank"
                rel="noreferrer"
                className="view-btn"
              >
                View Agreement PDF
              </a>
            )}
          </>
        ) : a.status === "Rejected" ? (
          <p className="rejected">❌ Rejected by Lawyer</p>
        ) : (
          <p className="pending">⌛ Awaiting Lawyer Approval</p>
        )}
      </div>
    ))
  ) : (
    <p>No agreements found.</p>
  )}
</section>


        {/* Consultations */}
        <section>
          <h2>Consultations</h2>
          {consultations.length === 0 ? <p>No consultations yet.</p> : consultations.map((c) => (
            <div key={c.id} className="consult-card">
              <p><strong>Lawyer:</strong> {c.lawyer_email}</p>
              <p><strong>Topic:</strong> {c.topic}</p>
              <p><strong>Message:</strong> {c.message}</p>
              <p><strong>Status:</strong> {c.status}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
};

export default LandlordDashboard;
