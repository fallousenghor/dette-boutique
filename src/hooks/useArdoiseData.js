import { useCallback, useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

/* Supabase renvoie du snake_case ; l'app parle camelCase. */
const mapClient = (r) => ({
  id: r.id,
  nom: r.nom,
  telephone: r.telephone || "",
  adresse: r.adresse || "",
  createdAt: r.created_at,
});
const mapDebt = (r) => ({
  id: r.id,
  clientId: r.client_id,
  description: r.description,
  montantTotal: Number(r.montant_total),
  montantRestant: Number(r.montant_restant),
  status: r.status,
  createdAt: r.created_at,
  lastReminderAt: r.last_reminder_at,
});
const mapPayment = (r) => ({
  id: r.id,
  debtId: r.debt_id,
  montant: Number(r.montant),
  date: r.date,
});

export function useArdoiseData() {
  const [clients, setClients] = useState([]);
  const [debts, setDebts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refetchAll = useCallback(async () => {
    setError(null);
    const [c, d, p] = await Promise.all([
      supabase.from("clients").select("*").order("nom", { ascending: true }),
      supabase.from("debts").select("*").order("created_at", { ascending: false }),
      supabase.from("payments").select("*").order("date", { ascending: false }),
    ]);
    if (c.error || d.error || p.error) {
      setError(c.error || d.error || p.error);
      setLoading(false);
      return;
    }
    setClients(c.data.map(mapClient));
    setDebts(d.data.map(mapDebt));
    setPayments(p.data.map(mapPayment));
    setLoading(false);
  }, []);

  useEffect(() => {
    refetchAll();

    // Se resynchronise automatiquement si un autre appareil (un autre employé)
    // modifie les données pendant que l'app est ouverte.
    const channel = supabase
      .channel("ardoise-sync")
      .on("postgres_changes", { event: "*", schema: "public", table: "clients" }, refetchAll)
      .on("postgres_changes", { event: "*", schema: "public", table: "debts" }, refetchAll)
      .on("postgres_changes", { event: "*", schema: "public", table: "payments" }, refetchAll)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetchAll]);

  /* ---------------- clients ---------------- */
  async function saveClient(data) {
    if (data.id) {
      const { error: err } = await supabase
        .from("clients")
        .update({ nom: data.nom, telephone: data.telephone, adresse: data.adresse })
        .eq("id", data.id);
      if (err) throw err;
    } else {
      const { error: err } = await supabase
        .from("clients")
        .insert({ nom: data.nom, telephone: data.telephone, adresse: data.adresse });
      if (err) throw err;
    }
    await refetchAll();
  }

  async function deleteClient(id) {
    // ON DELETE CASCADE côté base supprime les dettes et paiements liés.
    const { error: err } = await supabase.from("clients").delete().eq("id", id);
    if (err) throw err;
    await refetchAll();
  }

  /* ---------------- debts ---------------- */
  async function saveDebt(data) {
    if (data.id) {
      const { error: err } = await supabase
        .from("debts")
        .update({ description: data.description, montant_total: data.montantTotal })
        .eq("id", data.id);
      if (err) throw err;
    } else {
      const { error: err } = await supabase.from("debts").insert({
        client_id: data.clientId,
        description: data.description,
        montant_total: data.montantTotal,
        montant_restant: data.montantTotal,
      });
      if (err) throw err;
    }
    await refetchAll();
  }

  async function deleteDebt(id) {
    const { error: err } = await supabase.from("debts").delete().eq("id", id);
    if (err) throw err;
    await refetchAll();
  }

  /* ---------------- payments ---------------- */
  async function addPayment(debtId, montant) {
    // Le trigger SQL recalcule montant_restant / status automatiquement.
    const { error: err } = await supabase.from("payments").insert({ debt_id: debtId, montant });
    if (err) throw err;
    await refetchAll();
  }

  /* ---------------- rappels WhatsApp ---------------- */
  async function markReminderSent(debtIds) {
    const ids = Array.isArray(debtIds) ? debtIds : [debtIds];
    const now = new Date().toISOString();
    // Best-effort : on ne bloque jamais l'ouverture de WhatsApp pour ça,
    // donc les erreurs ici sont juste avalées silencieusement.
    try {
      await supabase.from("debts").update({ last_reminder_at: now }).in("id", ids);
      await refetchAll();
    } catch {
      /* ignore */
    }
  }

  return {
    clients,
    debts,
    payments,
    loading,
    error,
    refetchAll,
    saveClient,
    deleteClient,
    saveDebt,
    deleteDebt,
    addPayment,
    markReminderSent,
  };
}
