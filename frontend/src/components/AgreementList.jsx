import React, { useEffect, useState } from "react";
import API from "../api";

export default function AgreementList({ onSelect }) {
  const [agreements, setAgreements] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAgreements = async () => {
    try {
      setLoading(true);
      const res = await API.get("/agreements");
      setAgreements(res.data.agreements);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      console.error(err);
      alert("Failed to fetch agreements");
    }
  };

  useEffect(() => { fetchAgreements(); }, []);

  return (
    <div className="p-4">
      <h3 className="text-xl font-semibold mb-2">Agreements</h3>
      {loading ? <div>Loading...</div> : (
        <div className="space-y-2">
          {agreements.length === 0 && <div>No agreements found</div>}
          {agreements.map(a => (
            <div key={a.id} className="p-3 border rounded flex justify-between items-center">
              <div>
                <div className="font-medium">Agreement #{a.id} — {a.status}</div>
                <div className="text-xs">Rent: ₹{a.rent} | From: {a.start_date} to {a.end_date}</div>
              </div>
              <div className="space-x-2">
                <button onClick={() => onSelect && onSelect(a)} className="px-3 py-1 bg-gray-100 rounded">View</button>
                {a.file_path && <a href={a.file_path} target="_blank" rel="noreferrer" className="px-3 py-1 bg-green-100 rounded">Download</a>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
