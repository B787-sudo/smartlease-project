import React, { useState } from "react";
import API from "../api";

export default function AgreementForm({ onCreated }) {
  const [form, setForm] = useState({
    landlord_id: "", tenant_id: "", property_id: "", rent: "", start_date: "", end_date: "", terms: ""
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handleFile = e => setFile(e.target.files[0]);

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      setLoading(true);
      const data = new FormData();
      Object.keys(form).forEach(k => {
        if (form[k] !== "") data.append(k, form[k]);
      });
      if (file) data.append("agreementFile", file);

      const res = await API.post("/agreements", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setLoading(false);
      alert("Agreement created");
      setForm({ landlord_id: "", tenant_id: "", property_id: "", rent: "", start_date: "", end_date: "", terms: "" });
      setFile(null);
      if (onCreated) onCreated(res.data.agreement);
    } catch (err) {
      setLoading(false);
      console.error(err);
      alert(err?.response?.data?.message || "Error creating agreement");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-white rounded shadow">
      <div className="grid grid-cols-2 gap-3">
        <input name="landlord_id" placeholder="Landlord ID" value={form.landlord_id} onChange={handleChange} className="p-2 border rounded" required />
        <input name="tenant_id" placeholder="Tenant ID" value={form.tenant_id} onChange={handleChange} className="p-2 border rounded" required />
        <input name="property_id" placeholder="Property ID (optional)" value={form.property_id} onChange={handleChange} className="p-2 border rounded" />
        <input name="rent" placeholder="Rent amount" value={form.rent} onChange={handleChange} className="p-2 border rounded" required />
        <input type="date" name="start_date" value={form.start_date} onChange={handleChange} className="p-2 border rounded" required />
        <input type="date" name="end_date" value={form.end_date} onChange={handleChange} className="p-2 border rounded" required />
      </div>

      <textarea name="terms" placeholder="Lease terms" value={form.terms} onChange={handleChange} className="w-full p-2 border rounded" rows="4" />
      <div>
        <input type="file" onChange={handleFile} />
      </div>
      <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded" disabled={loading}>
        {loading ? "Creating..." : "Create Agreement"}
      </button>
    </form>
  );
}
