import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/Home.css";

const features = [
  { icon: "📜", title: "Online Agreements", desc: "Easily create, sign, and manage agreements online." },
  { icon: "💳", title: "Secure Payments", desc: "Safe, encrypted transactions with instant confirmation." },
  { icon: "🔔", title: "Smart Alerts", desc: "Get notified for payments, renewals, and approvals." },
  { icon: "⚖️", title: "Legal Assistance", desc: "Lawyer-reviewed contracts for added security." },
];

const Home = () => {
  return (
    <div className="home">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">SmartLease</div>
        <div className="nav-links">
          <Link to="/login" className="nav-btn">Login</Link>
          <Link to="/register" className="nav-btn nav-btn-outline">Register</Link>
        </div>
      </nav>

      {/* Hero */}
      <motion.section
        className="hero"
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1>Smart Online Rental Agreements</h1>
        <p>Manage rental properties, agreements, and payments all in one place.</p>
        <div className="hero-buttons">
          <Link to="/register" className="btn primary">Get Started</Link>
          <Link to="/login" className="btn secondary">Learn More</Link>
        </div>
      </motion.section>

      {/* Features */}
      <section className="features">
        {features.map((f, i) => (
          <motion.div key={i} className="feature-card" whileHover={{ scale: 1.05 }}>
            <div className="icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* Roles */}
      <section className="role-section">
        <motion.div className="role-card" whileHover={{ scale: 1.05 }}>
          <h2>Tenant</h2>
          <p>Track agreements, payments & renewals.</p>
          <Link to="/login?role=Tenant" className="btn role-btn">Tenant Dashboard</Link>
        </motion.div>

        <motion.div className="role-card" whileHover={{ scale: 1.05 }}>
          <h2>Landlord</h2>
          <p>Manage properties, tenants & agreements.</p>
          <Link to="/login?role=Landlord" className="btn role-btn">Landlord Dashboard</Link>
        </motion.div>

        <motion.div className="role-card" whileHover={{ scale: 1.05 }}>
          <h2>Lawyer</h2>
          <p>Review agreements & provide legal support.</p>
          <Link to="/login?role=Lawyer" className="btn role-btn">Lawyer Dashboard</Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>© {new Date().getFullYear()} SmartLease. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default Home;
