import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import TenantDashboard from "./pages/TenantDashboard";
import LandlordDashboard from "./pages/LandlordDashboard";
import LawyerDashboard from "./pages/LawyerDashboard";

const App = () => {
  return (
    <Routes>
      {/* Home page */}
      <Route path="/" element={<Home />} />

      {/* Auth routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Dashboards */}
      <Route path="/tenant-dashboard" element={<TenantDashboard />} />
      <Route path="/landlord-dashboard" element={<LandlordDashboard />} />
      <Route path="/lawyer-dashboard" element={<LawyerDashboard />} />

      {/* Default route */}
      <Route path="*" element={<Home />} />
    </Routes>
  );
};

export default App;
