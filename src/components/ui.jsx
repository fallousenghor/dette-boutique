import React from "react";
import { X, CheckCircle2, Clock } from "lucide-react";
import { COLOR } from "../lib/theme";

export function StatusBadge({ status }) {
  const paid = status === "PAYE";
  return (
    <span
      className="badge"
      style={{ background: paid ? COLOR.greenSoft : COLOR.amberSoft, color: paid ? COLOR.green : COLOR.amber }}
    >
      {paid ? <CheckCircle2 size={12} /> : <Clock size={12} />}
      {paid ? "Payée" : "En cours"}
    </span>
  );
}

export function KpiCard({ label, value, tone }) {
  const barColor =
    tone === "green" ? COLOR.green : tone === "red" ? COLOR.red : tone === "amber" ? COLOR.amber : COLOR.slate;
  return (
    <div className="kpi-card">
      <div className="kpi-bar" style={{ background: barColor }} />
      <div className="kpi-body">
        <div className="kpi-label">{label}</div>
        <div className="kpi-value">{value}</div>
      </div>
    </div>
  );
}

export function Sheet({ title, onClose, children }) {
  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="sheet-header">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function EmptyState({ icon, title, text }) {
  return (
    <div className="empty-state">
      {icon}
      <p className="empty-title">{title}</p>
      <p className="empty-text">{text}</p>
    </div>
  );
}

export function NavBtn({ icon, label, active, onClick }) {
  return (
    <button className={"nav-btn" + (active ? " nav-btn-active" : "")} onClick={onClick}>
      {icon}
      <span>{label}</span>
    </button>
  );
}
