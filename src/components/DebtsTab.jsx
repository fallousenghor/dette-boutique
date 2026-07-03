import React from "react";
import { Search, Plus, CreditCard, Receipt, Pencil, Trash2, ArrowLeft, CheckCircle2, MessageCircle } from "lucide-react";
import { COLOR } from "../lib/theme";
import { money, shortDate } from "../lib/format";
import { EmptyState, StatusBadge } from "./ui";

export default function DebtsTab({
  debts, search, setSearch, statusFilter, setStatusFilter, clientById,
  paymentsOf, openDebtId, setOpenDebtId, onAdd, onEdit, onDelete, onPay, onSendReminder,
}) {
  if (openDebtId) {
    const debt = debts.find((d) => d.id === openDebtId) || null;
    if (!debt) { setOpenDebtId(null); return null; }
    const client = clientById(debt.clientId);
    const hist = paymentsOf(debt.id);
    return (
      <div className="tab-pane">
        <button className="back-link" onClick={() => setOpenDebtId(null)}>
          <ArrowLeft size={16} /> Toutes les dettes
        </button>

        <div className="detail-card">
          <div className="detail-head">
            <h3>{debt.description}</h3>
            <div className="btn-row-tight">
              <button className="icon-btn" onClick={() => onEdit(debt)} aria-label="Modifier"><Pencil size={16} /></button>
              <button className="icon-btn icon-btn-danger" onClick={() => onDelete(debt)} aria-label="Supprimer"><Trash2 size={16} /></button>
            </div>
          </div>
          <div className="detail-row">{client ? client.nom : "Client supprimé"} · {shortDate(debt.createdAt)}</div>
          <div className="amount-grid">
            <div><span>Total</span><strong>{money(debt.montantTotal)}</strong></div>
            <div><span>Restant</span><strong style={{ color: debt.montantRestant > 0 ? COLOR.red : COLOR.green }}>{money(debt.montantRestant)}</strong></div>
          </div>
          <StatusBadge status={debt.status} />
          {debt.status === "EN_COURS" && (
            <>
              <button className="btn btn-primary" style={{ marginTop: 12, width: "100%" }} onClick={() => onPay(debt)}>
                Enregistrer un paiement
              </button>
              {client && client.telephone ? (
                <button className="btn btn-whatsapp" style={{ marginTop: 8, width: "100%" }} onClick={() => onSendReminder(debt)}>
                  <MessageCircle size={16} /> Envoyer un rappel par WhatsApp
                </button>
              ) : (
                <p className="empty-text" style={{ marginTop: 8 }}>
                  Ajoute un numéro de téléphone au client pour pouvoir envoyer un rappel.
                </p>
              )}
              {debt.lastReminderAt && (
                <p className="empty-text" style={{ marginTop: 6 }}>
                  Dernier rappel envoyé le {shortDate(debt.lastReminderAt)}.
                </p>
              )}
            </>
          )}
        </div>

        <h4 className="panel-title">Historique des paiements</h4>
        {hist.length === 0 ? (
          <EmptyState icon={<Receipt size={26} color={COLOR.inkSoft} />} title="Aucun paiement" text="Les paiements de cette dette s'afficheront ici." />
        ) : (
          <div className="card-list">
            {hist.map((p) => (
              <div key={p.id} className="row-card row-card-static">
                <div className="row-card-main">
                  <div className="row-card-title">{money(p.montant)}</div>
                  <div className="row-card-sub">{shortDate(p.date)}</div>
                </div>
                <CheckCircle2 size={18} color={COLOR.green} />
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
          <input placeholder="Rechercher par client…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-primary btn-icon-only" onClick={onAdd} aria-label="Ajouter une dette">
          <Plus size={18} />
        </button>
      </div>

      <div className="chip-row">
        {[["TOUTES", "Toutes"], ["EN_COURS", "En cours"], ["PAYE", "Payées"]].map(([val, label]) => (
          <button key={val} className={"chip" + (statusFilter === val ? " chip-active" : "")} onClick={() => setStatusFilter(val)}>
            {label}
          </button>
        ))}
      </div>

      {debts.length === 0 ? (
        <EmptyState icon={<CreditCard size={26} color={COLOR.inkSoft} />} title="Aucune dette trouvée" text="Modifie tes filtres ou ajoute une nouvelle dette." />
      ) : (
        <div className="card-list">
          {debts.map((d) => {
            const client = clientById(d.clientId);
            const canRemind = d.status === "EN_COURS" && client && client.telephone;
            return (
              <div key={d.id} className="row-card" onClick={() => setOpenDebtId(d.id)}>
                <div className="row-card-main">
                  <div className="row-card-title">{client ? client.nom : "Client supprimé"}</div>
                  <div className="row-card-sub">{d.description}</div>
                </div>
                {canRemind && (
                  <button
                    className="icon-btn icon-btn-whatsapp"
                    onClick={(e) => { e.stopPropagation(); onSendReminder(d); }}
                    aria-label={`Envoyer un rappel WhatsApp pour ${d.description}`}
                  >
                    <MessageCircle size={15} />
                  </button>
                )}
                <div className="row-card-end">
                  <div className="row-card-amount">{money(d.montantRestant)}</div>
                  <StatusBadge status={d.status} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
