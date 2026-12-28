/* Aggiunge la card in cima a una vista della plancia, senza toccare il resto. Senza DOM: provabile con node. */
export const CARD_TYPE = "custom:casa-energia-card";

const hasCard = (node, type) => !!node && typeof node === "object" && (node.type === type || Object.values(node).some((x) => hasCard(x, type)));

/* Restituisce { config } con la card aggiunta, oppure { error } con il motivo (frase da tradurre). */
export function addCard(config, viewIndex, column = null, type = CARD_TYPE) {
  if (!config || config.strategy || !Array.isArray(config.views)) return { error: "Questa plancia è generata da Home Assistant: prima va resa modificabile (Modifica plancia → Prendi il controllo)." };
  const view = config.views[viewIndex];
  if (!view || view.strategy) return { error: "Questa vista è generata automaticamente e non si può modificare." };
  if (hasCard(view, type)) return { error: "La card c'è già in questa vista." };
  if (view.type === "panel") return { error: "Questa vista mostra una sola card a tutto schermo: scegline un'altra." };
  const next = structuredClone(config), target = next.views[viewIndex], card = { type };
  const into = column === null ? null : (target.sections || [])[column];
  if (into) into.cards = [card, ...(into.cards || [])];
  else if (target.type === "sections" || Array.isArray(target.sections)) target.sections = [{ type: "grid", cards: [card] }, ...(target.sections || [])];
  else target.cards = [card, ...(target.cards || [])];
  return { config: next };
}
