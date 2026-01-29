import React, { useState } from "react";
import API from "../api";

export default function AgreementDetail({ agreement, onUpdated }) {
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  if (!agreement) return <div className="p-4">Select an agreement to view details.</div>;

  const handleAction = async (status) => {
    try {
      setLoading(true);
      const res = await API.put(`/agreements/${agreement.id}/status`, { status, lawyer_comments: comment });
      setLoading(false);
      alert("Updated");
      onUpdated && onUpdated(res.data.agreement);
    } catch (err) {
      setLoading(false);
      alert(err?.response?.data?.message || "Error");
      console.error(err);
    }
  };

  return (
    <div className="p-4 bg-white rounded shadow">
      <h3 className="text-lg font-semibold mb-2">Agreement #{agreement.id}</h3>
      <div className="text-sm mb-2">Status: <strong>{agreement.status}</strong></div>
      <div className="mb-2">Rent: ₹{agreement.rent}</div>
      <div className="mb-2">Period: {agreement.start_date} → {agreement.end_date}</div>
      <div className="mb-2">Terms: <pre className="whitespace-pre-wrap">{agreement.terms}</pre></div>
      {agreement.file_path && <div className="mb-2"><a href={agreement.file_path} target="_blank" rel="noreferrer" className="underline">Open agreement file</a></div>}

      {/* Show approve UI if current user is lawyer (you must control rendering based on role in your app) */}
      <div className="mt-4">
        <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Comments (optional)" className="w-full p-2 border rounded mb-2" />
        <div className="flex gap-2">
          <button onClick={() => handleAction("Approved")} className="px-3 py-1 bg-green-600 text-white rounded" disabled={loading}>Approve</button>
          <button onClick={() => handleAction("Rejected")} className="px-3 py-1 bg-red-600 text-white rounded" disabled={loading}>Reject</button>
        </div>
      </div>
    </div>
  );
}
