import "./loan-view.css";
import { Outlet } from "react-router-dom";

export function LoanView() {
  return (
    <section id="loan-view" className="operation-view">
      <div className="container-lg" id="loan-container">
        <Outlet />
        {/* STEP 1: PRE-APPROVED OFFER OVERVIEW & STATUTORY RISK DISCLOSURE */}
        {/* STEP 2: LOAN CONFIGURATION FORM */}
        {/* STEP 3: FINAL REVIEW, BINDING CONSENTS & SUBMISSION */}
        {/* STEP 4: DECISION & DISBURSEMENT RESULT */}
      </div>
    </section>
  );
}
