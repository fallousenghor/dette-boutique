export const money = (n) =>
  Math.round(Number(n) || 0)
    .toLocaleString("fr-FR")
    .replace(/\u202f/g, " ") + " FCFA";

export const shortDate = (isoOrDate) =>
  new Date(isoOrDate).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const monthLabel = (isoDate) => {
  const d = new Date(isoDate);
  const s = d.toLocaleDateString("fr-FR", { month: "short", year: "2-digit" });
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export const todayISO = () => new Date().toISOString().slice(0, 10);
