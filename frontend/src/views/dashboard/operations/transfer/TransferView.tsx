import { Outlet } from "react-router-dom";
import "./transfer-view.css";

export function TransferView() {
  return (
    <section id="transfer-view" className="operation-view">
      <div className="container-lg" id="transfer-container">
        {/* Render current step via Router Outlet */}
        <Outlet />
      </div>
    </section>
  );
}
