import "./loan-view.css";
import { LoanConfirmation } from "./steps/LoanConfirmation";
import { LoanOffer } from "./steps/LoanOffer";
import { LoanForm } from "./steps/LoanForm";
import { LoanResult } from "./steps/LoanResult";

export function LoanView() {
  return (
    <section id="loan-view" className="operation-view">
      <div className="container-lg" id="loan-container">
        {/* STEP 1: PRE-APPROVED OFFER OVERVIEW & STATUTORY RISK DISCLOSURE */}
        <LoanOffer />

        {/* STEP 2: LOAN CONFIGURATION FORM */}
        <LoanForm />

        {/* STEP 3: FINAL REVIEW, BINDING CONSENTS & SUBMISSION */}
        <LoanConfirmation />

        {/* STEP 4: DECISION & DISBURSEMENT RESULT */}
        <LoanResult />
      </div>
    </section>
  );
}
