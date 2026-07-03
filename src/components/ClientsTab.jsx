import React from "react";
import { Search, Plus, Users, CreditCard, Phone, MapPin, Pencil, Trash2, ArrowLeft, ChevronRight, MessageCircle } from "lucide-react";
import { COLOR } from "../lib/theme";
import { money, shortDate } from "../lib/format";
import { EmptyState, StatusBadge } from "./ui";

export default function ClientsTab({
  clients, search, setSearch, remainingOf, debtsOf, clientById,
  openClientId, setOpenClientId, onAdd, onEdit, onDelete, onAddDebtFor, onOpenDebt, onSendReminder,
}) {
  if (openClientId) {
    const client = clientById(openClientId);
    if (!client) { setOpenClientId(null); return null; }
    const clientDebts = debtsOf(client.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const restant = remainingOf(client.id);
    const enCours = clientDebts.filter((d) => d.status === "EN_COURS");
    const lastReminder = enCours
      .map((d) => d.lastReminderAt)
      .filter(Boolean)
      .sort()
      .pop();
    return (
      <div className="tab-pane">
        <button className="back-link" onClick={() => setOpenClientId(null)}>
          <ArrowLeft size={16} /> Tous les clients
        </button>

        <div className="detail-card">
          <div className="detail-head">
            <h3>{client.nom}</h3>
            <div className="btn-row-tight">
              <button className="icon-btn" onClick={() => onEdit(client)} aria-label="Modifier"><Pencil size={16} /></button>
              <button className="icon-btn icon-btn-danger" onClick={() => onDelete(client)} aria-label="Supprimer"><Trash2 size={16} /></button>
            </div>
          </div>
          <div className="detail-row"><Phone size={14} /> {client.telephone || "—"}</div>
          <div className="detail-row"><MapPin size={14} /> {client.adresse || "—"}</div>
          <div className="detail-balance" style={{ color: restant > 0 ? COLOR.red : COLOR.green }}>
            {restant > 0 ? `Doit ${money(restant)}` : "À jour — rien à payer"}
          </div>

          {enCours.length > 0 && (
            <>
              {client.telephone ? (
                <button className="btn btn-whatsapp" style={{ marginTop: 12, width: "100%" }} onClick={() => onSendReminder(client)}>
                  <MessageCircle size={16} /> Envoyer un rappel par WhatsApp
                </button>
              ) : (
                <p className="empty-text" style={{ marginTop: 12 }}>
                  Ajoute un numéro de téléphone pour pouvoir envoyer un rappel.
                </p>
              )}
              {lastReminder && (
                <p className="empty-text" style={{ marginTop: 6 }}>
                  Dernier rappel envoyé le {shortDate(lastReminder)}.
                </p>
              )}
            </>
          )}
        </div>

        <div className="section-header">
          <h4 className="panel-title">Dettes de ce client</h4>
          <button className="btn btn-small" onClick={() => onAddDebtFor(client.id)}>
            <Plus size={14} /> Dette
          </button>
        </div>

        {clientDebts.length === 0 ? (
          <EmptyState icon={<CreditCard size={26} color={COLOR.inkSoft} />} title="Aucune dette" text="Ce client n'a pas encore de dette enregistrée." />
        ) : (
          <div className="card-list">
            {clientDebts.map((d) => (
              <div key={d.id} className="row-card" onClick={() => onOpenDebt(d.id)}>
                <div className="row-card-main">
                  <div className="row-card-title">{d.description}</div>
                  <div className="row-card-sub">{shortDate(d.createdAt)}</div>
                </div>
                <div className="row-card-end">
                  <div className="row-card-amount">{money(d.montantRestant)}</div>
                  <StatusBadge status={d.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="tab-pane">
      <div className="search-row">
        <div className="search-box">
          <Search size={16} color={COLOR.inkSoft} />
          <input placeholder="Rechercher un client…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-primary btn-icon-only" onClick={onAdd} aria-label="Ajouter un client">
          <Plus size={18} />
        </button>
      </div>

      {clients.length === 0 ? (
        <EmptyState icon={<Users size={26} color={COLOR.inkSoft} />} title="Aucun client" text="Ajoute ton premier client pour commencer le registre." />
      ) : (
        <div className="card-list">
          {clients.map((c) => {
            const restant = remainingOf(c.id);
            const canRemind = restant > 0 && c.telephone;
            return (
              <div key={c.id} className="row-card" onClick={() => setOpenClientId(c.id)}>
                <div className="avatar">{c.nom.charAt(0)}</div>
                <div className="row-card-main">
                  <div className="row-card-title">{c.nom}</div>
                  <div className="row-card-sub">{c.telephone || "Pas de téléphone"}</div>
                </div>
                {canRemind && (
                  <button
                    className="icon-btn icon-btn-whatsapp"
                    onClick={(e) => { e.stopPropagation(); onSendReminder(c); }}
                    aria-label={`Envoyer un rappel WhatsApp à ${c.nom}`}
                  >
                    <MessageCircle size={15} />
                  </button>
                )}
                <div className="row-card-end">
                  <div className="row-card-amount" style={{ color: restant > 0 ? COLOR.red : COLOR.green }}>
                    {restant > 0 ? money(restant) : "À jour"}
                  </div>
                  <ChevronRight size={16} color={COLOR.inkSoft} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
