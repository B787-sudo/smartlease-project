import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/LawyerDashboard.css";

const LawyerDashboard = () => {
  const [agreements, setAgreements] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState({});
  const [activeTab, setActiveTab] = useState("agreements");
  const [profile, setProfile] = useState(null);
  const [replyMessage, setReplyMessage] = useState({});
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  // Fetch data based on active tab
  useEffect(() => {
    if (activeTab === "agreements") fetchAgreements();
    if (activeTab === "consultations") fetchConsultations();
    if (activeTab === "profile") fetchProfile();
  }, [activeTab]);

  // 🔹 Fetch Pending Agreements
  const fetchAgreements = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/lawyer/pending", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAgreements(res.data);
    } catch (err) {
      console.error("Error fetching agreements:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Fetch Consultations (landlord + tenant)
  const fetchConsultations = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/lawyer/consultations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConsultations(res.data);
    } catch (err) {
      console.error("Error fetching consultations:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Fetch Lawyer Profile
  const fetchProfile = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/lawyer/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile(res.data);
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  // 🔹 Approve Agreement
  const handleApprove = async (id) => {
    try {
      const res = await axios.post(
        `http://localhost:5000/api/lawyer/agreement/${id}/approve`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.message);
      if (res.data.pdf_url) {
        window.open(`http://localhost:5000${res.data.pdf_url}`, "_blank");
      }
      setAgreements(agreements.filter((a) => a.id !== id));
    } catch (err) {
      alert("Failed to approve agreement.");
    }
  };

  // 🔹 Reject Agreement
  const handleReject = async (id) => {
    const reason = notes[id] || prompt("Enter reason for rejection:");
    if (!reason) return;

    try {
      await axios.post(
        `http://localhost:5000/api/lawyer/agreement/${id}/reject`,
        { reason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Agreement #${id} rejected.`);
      setAgreements(agreements.filter((a) => a.id !== id));
    } catch (err) {
      alert("Failed to reject agreement.");
    }
  };

  // 🔹 Reply to Consultation
  const handleReply = async (consultId) => {
    try {
      await axios.post(
        `http://localhost:5000/api/lawyer/consultations/${consultId}/reply`,
        { reply: replyMessage[consultId] },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("✅ Reply sent successfully!");
      setReplyMessage({ ...replyMessage, [consultId]: "" });
      fetchConsultations();
    } catch (err) {
      console.error(err);
      alert("Failed to send reply.");
    }
  };

  // 🔹 Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <h2>⚖️ Lawyer Panel</h2>
        <ul>
          <li
            className={activeTab === "agreements" ? "active" : ""}
            onClick={() => setActiveTab("agreements")}
          >
            Agreements
          </li>
          <li
            className={activeTab === "consultations" ? "active" : ""}
            onClick={() => setActiveTab("consultations")}
          >
            Consultations
          </li>
          <li
            className={activeTab === "profile" ? "active" : ""}
            onClick={() => setActiveTab("profile")}
          >
            Profile
          </li>
          <li onClick={handleLogout}>Logout</li>
        </ul>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Agreements */}
        {activeTab === "agreements" && (
          <>
            <h1>📜 Pending Agreements</h1>
            {loading ? (
              <p>Loading agreements...</p>
            ) : agreements.length === 0 ? (
              <p>No agreements pending.</p>
            ) : (
              <div className="agreement-grid">
                {agreements.map((a) => (
                  <div key={a.id} className="agreement-card">
                    <h3>Agreement #{a.id}</h3>
                    <p><b>Landlord:</b> {a.landlord_name} ({a.landlord_email})</p>
                    <p><b>Tenant:</b> {a.tenant_name} ({a.tenant_email})</p>
                    <p><b>Property:</b> {a.property_name}</p>
                    <p><b>Rent:</b> ₹{a.rent}</p>
                    <textarea
                      placeholder="Write notes or rejection reason..."
                      value={notes[a.id] || ""}
                      onChange={(e) => setNotes({ ...notes, [a.id]: e.target.value })}
                    />
                    <div className="action-buttons">
                      <button onClick={() => handleApprove(a.id)} className="approve-btn">✅ Approve</button>
                      <button onClick={() => handleReject(a.id)} className="reject-btn">❌ Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Consultations */}
        {activeTab === "consultations" && (
          <div>
            <h1>💬 Consultation Requests</h1>
            {loading ? (
              <p>Loading consultations...</p>
            ) : consultations.length === 0 ? (
              <p>No consultations found.</p>
            ) : (
              consultations.map((c) => (
                <div key={c.id} className="consult-card">
                  <p><b>From:</b> {c.landlord_email || c.tenant_email}</p>
                  <p><b>Topic:</b> {c.topic}</p>
                  <p><b>Message:</b> {c.message}</p>
                  <p><b>Status:</b> {c.status}</p>

                  {c.reply ? (
                    <p><b>Reply:</b> {c.reply}</p>
                  ) : (
                    <div className="reply-section">
                      <textarea
                        placeholder="Write your reply..."
                        value={replyMessage[c.id] || ""}
                        onChange={(e) =>
                          setReplyMessage({ ...replyMessage, [c.id]: e.target.value })
                        }
                      />
                      <button onClick={() => handleReply(c.id)}>Send Reply</button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Profile */}
        {activeTab === "profile" && (
          <div className="profile-section">
            <h1>👤 My Profile</h1>
            {profile ? (
              <div className="profile-card">
                <p><b>Name:</b> {profile.name}</p>
                <p><b>Email:</b> {profile.email}</p>
                <p><b>Role:</b> {profile.role}</p>
                <p>
                  <b>Status:</b>{" "}
                  {profile.is_verified ? "✅ Verified Lawyer" : "⏳ Pending Verification"}
                </p>
              </div>
            ) : (
              <p>Loading profile...</p>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default LawyerDashboard;
