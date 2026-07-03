import { money, shortDate } from "./format";
import { BOUTIQUE_NAME } from "./config";

/**
 * Normalise un numéro saisi localement (ex. "77 123 45 67" ou "0771234567")
 * vers le format international attendu par wa.me (sans "+", sans espaces).
 * Par défaut on suppose un indicatif Sénégal (221) si aucun indicatif n'est
 * déjà présent — à ajuster si la boutique est dans un autre pays.
 */
export function toWhatsAppNumber(rawPhone) {
  let digits = (rawPhone || "").replace(/\D/g, "");
  if (!digits) return null;

  if (digits.startsWith("00")) digits = digits.slice(2); // 00221... -> 221...

  if (digits.length === 9) {
    // Numéro local sans indicatif, ex. "771234567"
    digits = "221" + digits;
  } else if (digits.length === 10 && digits.startsWith("0")) {
    // Numéro local avec 0 initial, ex. "0771234567"
    digits = "221" + digits.slice(1);
  }
  // Sinon on suppose que l'indicatif pays est déjà inclus (ex. "221771234567").

  return digits.length >= 10 ? digits : null;
}

export function buildWhatsAppLink(rawPhone, message) {
  const number = toWhatsAppNumber(rawPhone);
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Message de rappel pour une seule dette. */
export function buildDebtReminderMessage(client, debt) {
  return [
    `Bonjour ${client.nom}, ceci est un rappel de ${BOUTIQUE_NAME}.`,
    ``,
    `Solde restant : ${money(debt.montantRestant)}`,
    `Pour : ${debt.description} (achat du ${shortDate(debt.createdAt)})`,
    ``,
    `Merci de passer régler dès que possible. 🙏`,
  ].join("\n");
}

/** Message de rappel groupé pour toutes les dettes en cours d'un client. */
export function buildClientReminderMessage(client, debtsEnCours) {
  const lignes = debtsEnCours.map((d) => `- ${d.description} : ${money(d.montantRestant)}`);
  const total = debtsEnCours.reduce((s, d) => s + d.montantRestant, 0);
  return [
    `Bonjour ${client.nom}, ceci est un rappel de ${BOUTIQUE_NAME} concernant votre compte :`,
    ``,
    ...lignes,
    ``,
    `Total à régler : ${money(total)}`,
    ``,
    `Merci de passer régler dès que possible. 🙏`,
  ].join("\n");
}
