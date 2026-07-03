import React, { useState } from "react";
import { Sheet, Field } from "./ui";
import { money } from "../lib/format";

export function ClientFormSheet({ initial, onCancel, onSave }) {
  const [nom, setNom] = useState(initial.nom || "");
  const [telephone, setTelephone] = useState(initial.telephone || "");
  const [adresse, setAdresse] = useState(initial.adresse || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const isEdit = Boolean(initial.id);
  const canSave = nom.trim().length > 0 && !saving;

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await onSave({ id: initial.id, nom: nom.trim(), telephone: telephone.trim(), adresse: adresse.trim() });
    } catch (e) {
      setError(e.message || "Une erreur est survenue.");
      setSaving(false);
    }
  }

  return (
    <Sheet title={isEdit ? "Modifier le client" : "Nouveau client"} onClose={onCancel}>
      <Field label="Nom complet">
        <input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex. Aminata Diop" autoFocus />
      </Field>
      <Field label="Téléphone">
        <input value={telephone} onChange={(e) => setTelephone(e.target.value)} placeholder="Ex. 77 123 45 67" />
      </Field>
      <Field label="Adresse">
        <input value={adresse} onChange={(e) => setAdresse(e.target.value)} placeholder="Ex. Sicap Liberté, Dakar" />
      </Field>
      {error && <p className="field-error">{error}</p>}
      <div className="btn-row">
        <button className="btn btn-ghost" onClick={onCancel} disabled={saving}>Annuler</button>
        <button className="btn btn-primary" disabled={!canSave} onClick={handleSave}>
          {saving ? "Enregistrement…" : isEdit ? "Enregistrer" : "Ajouter le client"}
        </button>
      </div>
    </Sheet>
  );
}

export function DebtFormSheet({ initial, clients, onCancel, onSave }) {
  const [clientId, setClientId] = useState(initial.clientId || (clients[0] && clients[0].id) || "");
  const [description, setDescription] = useState(initial.description || "");
  const [montantTotal, setMontantTotal] = useState(initial.montantTotal ? String(initial.montantTotal) : "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const isEdit = Boolean(initial.id);
  const amountNum = parseInt(montantTotal, 10);
  const canSave = clientId && description.trim().length > 0 && amountNum > 0 && !saving;

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await onSave({ id: initial.id, clientId, description: description.trim(), montantTotal: amountNum });
    } catch (e) {
      setError(e.message || "Une erreur est survenue.");
      setSaving(false);
    }
  }

  return (
    <Sheet title={isEdit ? "Modifier la dette" : "Nouvelle dette"} onClose={onCancel}>
      {!isEdit && (
        <Field label="Client">
          <select value={clientId} onChange={(e) => setClientId(e.target.value)}>
            {clients.length === 0 && <option value="">Aucun client — ajoute-en un d'abord</option>}
            {clients.map((c) => (
              <option key={c.id} value={c.id}>{c.nom}</option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Description (produit acheté)">
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex. Riz, huile, sucre" autoFocus />
      </Field>
      <Field label="Montant total (FCFA)">
        <input type="number" inputMode="numeric" value={montantTotal} onChange={(e) => setMontantTotal(e.target.value)} placeholder="Ex. 15000" />
      </Field>
      {error && <p className="field-error">{error}</p>}
      <div className="btn-row">
        <button className="btn btn-ghost" onClick={onCancel} disabled={saving}>Annuler</button>
        <button className="btn btn-primary" disabled={!canSave} onClick={handleSave}>
          {saving ? "Enregistrement…" : isEdit ? "Enregistrer" : "Ajouter la dette"}
        </button>
      </div>
    </Sheet>
  );
}

export function PaymentFormSheet({ debt, client, onCancel, onSave }) {
  const [montant, setMontant] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const amountNum = parseInt(montant, 10);
  const canSave = debt && amountNum > 0 && amountNum <= debt.montantRestant && !saving;

  if (!debt) return null;

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await onSave(amountNum);
    } catch (e) {
      setError(e.message || "Une erreur est survenue.");
      setSaving(false);
    }
  }

  return (
    <Sheet title="Enregistrer un paiement" onClose={onCancel}>
      <p className="sheet-context">
        {client ? client.nom : "Client"} · {debt.description}
        <br />
        Reste à payer : <strong>{money(debt.montantRestant)}</strong>
      </p>
      <Field label="Montant reçu (FCFA)">
        <input type="number" inputMode="numeric" value={montant} onChange={(e) => setMontant(e.target.value)} placeholder="Ex. 5000" autoFocus />
      </Field>
      <div className="quick-amounts">
        <button className="chip" onClick={() => setMontant(String(debt.montantRestant))}>Solde complet</button>
        {[1000, 2000, 5000].filter((v) => v < debt.montantRestant).map((v) => (
          <button key={v} className="chip" onClick={() => setMontant(String(v))}>{money(v)}</button>
        ))}
      </div>
      {montant && amountNum > debt.montantRestant && (
        <p className="field-error">Le montant doit être entre 1 et {money(debt.montantRestant)}.</p>
      )}
      {error && <p className="field-error">{error}</p>}
      <div className="btn-row">
        <button className="btn btn-ghost" onClick={onCancel} disabled={saving}>Annuler</button>
        <button className="btn btn-primary" disabled={!canSave} onClick={handleSave}>
          {saving ? "Enregistrement…" : "Confirmer le paiement"}
        </button>
      </div>
    </Sheet>
  );
}
