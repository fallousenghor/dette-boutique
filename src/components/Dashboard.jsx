import React from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { TrendingUp, BadgeCheck, Wallet, ChevronRight } from "lucide-react";
import { COLOR } from "../lib/theme";
import { money } from "../lib/format";
import { KpiCard, EmptyState } from "./ui";

export default function Dashboard({ stats, onOpenClient }) {
  return (
    <div className="tab-pane">
      <div className="kpi-grid">
        <KpiCard label="Total des dettes" value={money(stats.totalDettes)} tone="slate" />
        <KpiCard label="Total encaissé" value={money(stats.totalEncaisse)} tone="green" />
        <KpiCard label="Total restant" value={money(stats.totalRestant)} tone="red" />
        <KpiCard label="Clients en retard" value={stats.clientsEnRetard} tone="amber" />
      </div>

      <section className="panel">
        <h4 className="panel-title">Évolution des dettes créées</h4>
        {stats.evolution.length === 0 ? (
          <EmptyState icon={<TrendingUp size={26} color={COLOR.inkSoft} />} title="Rien à afficher" text="Ajoute une dette pour voir la courbe apparaître." />
        ) : (
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={stats.evolution} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid stroke={COLOR.paperLine} vertical={false} />
              <XAxis dataKey="mois" tick={{ fontSize: 11, fill: COLOR.inkSoft }} axisLine={{ stroke: COLOR.paperLine }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: COLOR.inkSoft }} axisLine={false} tickLine={false} width={44} tickFormatter={(v) => (v >= 1000 ? v / 1000 + "k" : v)} />
              <Tooltip formatter={(v) => money(v)} contentStyle={{ fontSize: 12, borderRadius: 10, border: `1px solid ${COLOR.paperLine}` }} />
              <Line type="monotone" dataKey="montant" stroke={COLOR.slate} strokeWidth={2.5} dot={{ r: 3, fill: COLOR.slate }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </section>

      <section className="panel">
        <h4 className="panel-title">Top clients débiteurs</h4>
        {stats.topClients.length === 0 ? (
          <EmptyState icon={<BadgeCheck size={26} color={COLOR.green} />} title="Tout est payé" text="Aucun client n'a de solde restant en ce moment." />
        ) : (
          <>
            <ResponsiveContainer width="100%" height={Math.max(120, stats.topClients.length * 34)}>
              <BarChart data={stats.topClients} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="nom" type="category" width={90} tick={{ fontSize: 11, fill: COLOR.ink }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v) => money(v)} contentStyle={{ fontSize: 12, borderRadius: 10, border: `1px solid ${COLOR.paperLine}` }} />
                <Bar dataKey="restant" fill={COLOR.red} radius={[0, 6, 6, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
            <ul className="mini-list">
              {stats.topClients.map((c) => (
                <li key={c.id} className="mini-list-row" onClick={() => onOpenClient(c.id)}>
                  <span>{c.nom}</span>
                  <span className="mini-list-amount">{money(c.restant)}</span>
                  <ChevronRight size={16} color={COLOR.inkSoft} />
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="panel">
        <h4 className="panel-title">Répartition des dettes</h4>
        {stats.repartition.length === 0 ? (
          <EmptyState icon={<Wallet size={26} color={COLOR.inkSoft} />} title="Aucune donnée" text="Les dettes apparaîtront ici une fois enregistrées." />
        ) : (
          <div className="donut-row">
            <ResponsiveContainer width={120} height={120}>
              <PieChart>
                <Pie data={stats.repartition} dataKey="value" innerRadius={34} outerRadius={56} paddingAngle={3}>
                  {stats.repartition.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="legend-col">
              {stats.repartition.map((r) => (
                <div key={r.name} className="legend-row">
                  <span className="legend-dot" style={{ background: r.color }} />
                  <span>{r.name}</span>
                  <strong>{money(r.value)}</strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
