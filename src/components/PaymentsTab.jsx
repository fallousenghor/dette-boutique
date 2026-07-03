import React from "react";
import { Receipt, CheckCircle2 } from "lucide-react";
import { COLOR } from "../lib/theme";
import { money, shortDate } from "../lib/format";
import { EmptyState } from "./ui";

export default function PaymentsTab({ payments, debts, clientById }) {
  return (
    <div className="tab-pane">
      <h4 className="panel-title">Historique global des paiements</h4>
      {payments.length === 0 ? (
        <EmptyState
          icon={<Receipt size={26} color={COLOR.inkSoft} />}
          title="Aucun paiement enregistré"
          text="Les paiements que tu enregistres apparaîtront ici, du plus récent au plus ancien."
        />
      ) : (
        <div className="card-list">
          {payments.map((p) => {
            const debt = debts.find((d) => d.id === p.debtId);
            const client = debt ? clientById(debt.clientId) : null;
            return (
              <div key={p.id} className="row-card row-card-static">
                <div className="avatar avatar-green"><CheckCircle2 size={16} /></div>
                <div className="row-card-main">
                  <div className="row-card-title">{client ? client.nom : "Client supprimé"}</div>
                  <div className="row-card-sub">{debt ? debt.description : "Dette supprimée"} · {shortDate(p.date)}</div>
                </div>
                <div className="row-card-amount" style={{ color: COLOR.green }}>+{money(p.montant)}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
