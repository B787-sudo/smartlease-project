import React, { useState } from "react";
import { FaUser, FaLock, FaEnvelope } from "react-icons/fa";
import { FaBuilding, FaBalanceScale } from "react-icons/fa";
import { FaHome } from "react-icons/fa";

const Auth = () => {
  const [role, setRole] = useState("Tenant");

  return (
    <div className="flex min-h-screen bg-gradient-to-r from-blue-500 to-blue-300 items-center justify-center">
      <div className="bg-white rounded-2xl shadow-lg flex w-4/5 max-w-5xl overflow-hidden">
        {/* Left Side - Login */}
        <div className="w-1/2 bg-blue-600 flex items-center justify-center p-10 relative">
          <div className="bg-white p-8 rounded-2xl shadow-lg w-80">
            <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">
              SmartLease
            </h2>

            {/* Email */}
            <div className="flex items-center border rounded-lg p-2 mb-4">
              <FaEnvelope className="text-gray-400 mr-2" />
              <input
                type="email"
                placeholder="Email"
                className="flex-1 outline-none"
              />
            </div>

            {/* Password */}
            <div className="flex items-center border rounded-lg p-2 mb-4">
              <FaLock className="text-gray-400 mr-2" />
              <input
                type="password"
                placeholder="Password"
                className="flex-1 outline-none"
              />
            </div>

            <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg">
              Log In
            </button>
          </div>
        </div>

        {/* Right Side - Registration */}
        <div className="w-1/2 p-10 flex flex-col justify-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Registration</h2>
          <p className="text-gray-500 mb-6">
            Select your role to register as a Tenant, Landlord, or Lawyer.
          </p>

          <div className="flex gap-6">
            {/* Tenant */}
            <button
              onClick={() => setRole("Tenant")}
              className={`flex flex-col items-center border-2 rounded-xl p-4 w-28 ${
                role === "Tenant"
                  ? "border-blue-600 text-blue-600"
                  : "border-gray-300 text-gray-500"
              }`}
            >
              <FaHome className="text-3xl mb-2" />
              Tenant
            </button>

            {/* Landlord */}
            <button
              onClick={() => setRole("Landlord")}
              className={`flex flex-col items-center border-2 rounded-xl p-4 w-28 ${
                role === "Landlord"
                  ? "border-blue-600 text-blue-600"
                  : "border-gray-300 text-gray-500"
              }`}
            >
              <FaBuilding className="text-3xl mb-2" />
              Landlord
            </button>

            {/* Lawyer */}
            <button
              onClick={() => setRole("Lawyer")}
              className={`flex flex-col items-center border-2 rounded-xl p-4 w-28 ${
                role === "Lawyer"
                  ? "border-blue-600 text-blue-600"
                  : "border-gray-300 text-gray-500"
              }`}
            >
              <FaBalanceScale className="text-3xl mb-2" />
              Lawyer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
