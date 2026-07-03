import React, { useMemo, useState } from "react";
import { LayoutGrid, Users, CreditCard, Receipt, AlertTriangle } from "lucide-react";
import { isSupabaseConfigured } from "./supabaseClient";
import { useArdoiseData } from "./hooks/useArdoiseData";
import { monthLabel } from "./lib/format";
import { COLOR } from "./lib/theme";
import { BOUTIQUE_NAME } from "./lib/config";
import { buildWhatsAppLink, buildClientReminderMessage, buildDebtReminderMessage } from "./lib/whatsapp";

import ConfigNotice from "./components/ConfigNotice";
import Dashboard from "./components/Dashboard";
import ClientsTab from "./components/ClientsTab";
import DebtsTab from "./components/DebtsTab";
import PaymentsTab from "./components/PaymentsTab";
import { Sheet, NavBtn } from "./components/ui";
import { ClientFormSheet, DebtFormSheet, PaymentFormSheet } from "./components/forms";

export default function App() {
  if (!isSupabaseConfigured) {
    return <ConfigNotice />;
  }
  return <ArdoiseApp />;
}

function ArdoiseApp() {
  const {
    clients, debts, payments, loading, error,
    saveClient, deleteClient, saveDebt, deleteDebt, addPayment, markReminderSent,
  } = useArdoiseData();

  const [tab, setTab] = useState("dashboard");

  const [clientForm, setClientForm] = useState(null);
  const [debtForm, setDebtForm] = useState(null);
  const [paymentForm, setPaymentForm] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [openClientId, setOpenClientId] = useState(null);
  const [openDebtId, setOpenDebtId] = useState(null);

  const [clientSearch, setClientSearch] = useState("");
  const [debtSearch, setDebtSearch] = useState("");
  const [debtStatusFilter, setDebtStatusFilter] = useState("TOUTES");

  const clientById = (id) => clients.find((c) => c.id === id);
  const debtsOf = (clientId) => debts.filter((d) => d.clientId === clientId);
  const paymentsOf = (debtId) => payments.filter((p) => p.debtId === debtId).sort((a, b) => b.date.localeCompare(a.date));
  const remainingOf = (clientId) => debtsOf(clientId).reduce((s, d) => s + d.montantRestant, 0);

  const stats = useMemo(() => {
    const totalDettes = debts.reduce((s, d) => s + d.montantTotal, 0);
    const totalRestant = debts.reduce((s, d) => s + d.montantRestant, 0);
    const totalEncaisse = totalDettes - totalRestant;
    const clientsEnRetard = new Set(debts.filter((d) => d.status === "EN_COURS").map((d) => d.clientId)).size;

    const topClients = clients
      .map((c) => ({ ...c, restant: remainingOf(c.id) }))
      .filter((c) => c.restant > 0)
      .sort((a, b) => b.restant - a.restant)
      .slice(0, 5);

    const byMonth = {};
    debts.forEach((d) => {
      const key = d.createdAt.slice(0, 7);
      byMonth[key] = (byMonth[key] || 0) + d.montantTotal;
    });
    const evolution = Object.keys(byMonth).sort().map((key) => ({ mois: monthLabel(key + "-01"), montant: byMonth[key] }));

    const repartition = [
      { name: "Encaissé", value: totalEncaisse, color: COLOR.green },
      { name: "Restant", value: totalRestant, color: COLOR.red },
    ].filter((r) => r.value > 0);

    return { totalDettes, totalRestant, totalEncaisse, clientsEnRetard, topClients, evolution, repartition };
  }, [clients, debts]);

  const filteredClients = clients
    .filter((c) => c.nom.toLowerCase().includes(clientSearch.toLowerCase()))
    .sort((a, b) => a.nom.localeCompare(b.nom));

  const filteredDebts = debts
    .filter((d) => {
      const client = clientById(d.clientId);
      const matchSearch = client && client.nom.toLowerCase().includes(debtSearch.toLowerCase());
      const matchStatus = debtStatusFilter === "TOUTES" || d.status === debtStatusFilter;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const allPayments = [...payments].sort((a, b) => b.date.localeCompare(a.date));

  async function handleDeleteConfirmed() {
    try {
      if (confirmDelete.kind === "client") await deleteClient(confirmDelete.id);
      else await deleteDebt(confirmDelete.id);
      setConfirmDelete(null);
      setOpenClientId(null);
      setOpenDebtId(null);
    } catch (e) {
      // laisse la fenêtre ouverte avec une erreur visible plutôt que de la fermer silencieusement
      setConfirmDelete((cd) => ({ ...cd, error: e.message || "Suppression impossible." }));
    }
  }

  async function handleSendClientReminder(client) {
    const enCours = debtsOf(client.id).filter((d) => d.status === "EN_COURS");
    if (enCours.length === 0) return;
    const link = buildWhatsAppLink(client.telephone, buildClientReminderMessage(client, enCours));
    if (!link) return;
    window.open(link, "_blank", "noopener,noreferrer");
    markReminderSent(enCours.map((d) => d.id));
  }

  async function handleSendDebtReminder(debt) {
    const client = clientById(debt.clientId);
    if (!client) return;
    const link = buildWhatsAppLink(client.telephone, buildDebtReminderMessage(client, debt));
    if (!link) return;
    window.open(link, "_blank", "noopener,noreferrer");
    markReminderSent(debt.id);
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <span className="sync-dot" /> Chargement du registre…
      </div>
    );
  }

  return (
    <div className="app-backdrop">
      <div className="phone-shell">
        <header className="app-header">
          <div>
            <div className="brand">Ardoise</div>
            <div className="brand-sub">{BOUTIQUE_NAME}</div>
          </div>
          <div className="brand-mark" aria-hidden="true">à l'ardoise</div>
        </header>

        {error && (
          <div className="error-banner" style={{ margin: "10px 16px 0" }}>
            <AlertTriangle size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
            Connexion à Supabase impossible pour le moment. Vérifie ta connexion internet.
          </div>
        )}

        <main className="app-main">
          {tab === "dashboard" && (
            <Dashboard stats={stats} onOpenClient={(id) => { setOpenClientId(id); setTab("clients"); }} />
          )}

          {tab === "clients" && (
            <ClientsTab
              clients={filteredClients}
              search={clientSearch}
              setSearch={setClientSearch}
              remainingOf={remainingOf}
              debtsOf={debtsOf}
              clientById={clientById}
              openClientId={openClientId}
              setOpenClientId={setOpenClientId}
              onAdd={() => setClientForm({})}
              onEdit={(c) => setClientForm(c)}
              onDelete={(c) => setConfirmDelete({ kind: "client", id: c.id, label: c.nom })}
              onAddDebtFor={(clientId) => setDebtForm({ clientId })}
              onOpenDebt={(id) => { setOpenDebtId(id); setTab("dettes"); }}
              onSendReminder={handleSendClientReminder}
            />
          )}

          {tab === "dettes" && (
            <DebtsTab
              debts={filteredDebts}
              search={debtSearch}
              setSearch={setDebtSearch}
              statusFilter={debtStatusFilter}
              setStatusFilter={setDebtStatusFilter}
              clientById={clientById}
              paymentsOf={paymentsOf}
              openDebtId={openDebtId}
              setOpenDebtId={setOpenDebtId}
              onAdd={() => setDebtForm({})}
              onEdit={(d) => setDebtForm(d)}
              onDelete={(d) => setConfirmDelete({ kind: "debt", id: d.id, label: d.description })}
              onPay={(d) => setPaymentForm({ debtId: d.id })}
              onSendReminder={handleSendDebtReminder}
            />
          )}

          {tab === "paiements" && (
            <PaymentsTab payments={allPayments} debts={debts} clientById={clientById} />
          )}
        </main>

        <nav className="bottom-nav">
          <NavBtn icon={<LayoutGrid size={20} />} label="Accueil" active={tab === "dashboard"} onClick={() => setTab("dashboard")} />
          <NavBtn icon={<Users size={20} />} label="Clients" active={tab === "clients"} onClick={() => setTab("clients")} />
          <NavBtn icon={<CreditCard size={20} />} label="Dettes" active={tab === "dettes"} onClick={() => setTab("dettes")} />
          <NavBtn icon={<Receipt size={20} />} label="Paiements" active={tab === "paiements"} onClick={() => setTab("paiements")} />
        </nav>
      </div>

      {clientForm !== null && (
        <ClientFormSheet initial={clientForm} onCancel={() => setClientForm(null)} onSave={async (data) => { await saveClient(data); setClientForm(null); }} />
      )}
      {debtForm !== null && (
        <DebtFormSheet initial={debtForm} clients={clients} onCancel={() => setDebtForm(null)} onSave={async (data) => { await saveDebt(data); setDebtForm(null); }} />
      )}
      {paymentForm !== null && (
        <PaymentFormSheet
          debt={debts.find((d) => d.id === paymentForm.debtId)}
          client={clientById(debts.find((d) => d.id === paymentForm.debtId)?.clientId)}
          onCancel={() => setPaymentForm(null)}
          onSave={async (montant) => { await addPayment(paymentForm.debtId, montant); setPaymentForm(null); }}
        />
      )}
      {confirmDelete && (
        <Sheet title="Confirmer la suppression" onClose={() => setConfirmDelete(null)}>
          <div className="confirm-box">
            <AlertTriangle size={28} color={COLOR.red} />
            <p>
              Supprimer <strong>{confirmDelete.label}</strong> ?
              {confirmDelete.kind === "client" && " Toutes ses dettes et paiements seront aussi supprimés."}
              {confirmDelete.kind === "debt" && " Son historique de paiements sera aussi supprimé."}
              {" "}Cette action est définitive.
            </p>
            {confirmDelete.error && <p className="field-error">{confirmDelete.error}</p>}
            <div className="btn-row">
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Annuler</button>
              <button className="btn btn-danger" onClick={handleDeleteConfirmed}>Supprimer</button>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  );
}
