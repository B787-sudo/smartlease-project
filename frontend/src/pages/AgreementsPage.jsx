import React, { useState } from "react";
import AgreementForm from "../components/AgreementForm";
import AgreementList from "../components/AgreementList";
import AgreementDetail from "../components/AgreementDetail";

export default function AgreementsPage() {
  const [selected, setSelected] = useState(null);

  return (
    <div className="p-6 grid grid-cols-3 gap-6">
      <div className="col-span-1">
        <AgreementForm onCreated={(a) => { /* optional: refresh list via ref or event bus */ }} />
      </div>
      <div className="col-span-1">
        <AgreementList onSelect={setSelected} />
      </div>
      <div className="col-span-1">
        <AgreementDetail agreement={selected} onUpdated={(a) => setSelected(a)} />
      </div>
    </div>
  );
}
