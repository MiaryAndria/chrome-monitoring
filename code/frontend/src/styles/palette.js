/**
 * Miroir JavaScript de src/styles/tokens.css.
 *
 * PALETTE STRICTE : 8 couleurs, aucune autre.
 * Le texte reste toujours en #09405A (lisible sur #E4F4F7) ; les couleurs
 * d'état servent aux pastilles, bordures et badges.
 *
 * À n'utiliser QUE là où une couleur doit être passée en valeur (SVG, Recharts,
 * style inline). Partout ailleurs, le CSS utilise var(--sfi-*).
 */

export const PALETTE = Object.freeze({
  navy: "#09405A",
  slate: "#3F6B7B",
  teal: "#2789A0",
  mint: "#74D6B7",
  amber: "#F2B84B",
  red: "#D64545",
  surface: "#E4F4F7",
  canvas: "#D2E6EA",

  /* Alias historiques : mêmes valeurs, noms conservés pour les imports existants. */
  teal500: "#2789A0",
  teal700: "#09405A",   // 19657C supprimé
  success: "#74D6B7",   // 5CC9A7 supprimé
  warning: "#F2B84B",
  critical: "#D64545",
});

/** Encre unique pour tout le texte de données. */
export const INK = PALETTE.navy;

export const EVENT_TYPE_STYLES = Object.freeze({
  KERNEL: { fill: PALETTE.red, ink: INK },
  EMBEDDED_CONTROLLER: { fill: PALETTE.amber, ink: INK },
  BROWSER: { fill: PALETTE.teal, ink: INK },
  APP: { fill: PALETTE.teal, ink: INK },
  ARRET_ANORMAL: { fill: PALETTE.slate, ink: INK },
  RAPPORT_AU_DEMARRAGE: { fill: PALETTE.slate, ink: INK },
});

export const EVENT_TYPE_FALLBACK = Object.freeze({ fill: PALETTE.slate, ink: INK });

/* Couleurs par identifiant de statut : stable même si le libellé est renommé
   (ex. « ACTIVE » → « mandeha »). Ids de t_statut : 1..4 pour les appareils. */
export const STATUS_COLORS_BY_ID = Object.freeze({
  1: PALETTE.mint,   // actif
  2: PALETTE.amber,  // en retard / délinquant
  3: PALETTE.slate,  // désactivé
  4: PALETTE.red,    // déprovisionné
});

export const STATUS_FALLBACK = [PALETTE.teal, PALETTE.slate, PALETTE.navy];

/**
 * Alertes : `fill` pour l'anneau et la pastille, `ink` pour le texte.
 * Le texte reste en navy : #F2B84B ou #74D6B7 en texte seraient illisibles.
 */
export const ALERT_STYLES = Object.freeze([
  { fill: PALETTE.red, ink: INK },
  { fill: PALETTE.amber, ink: INK },
  { fill: PALETTE.mint, ink: INK },
  { fill: PALETTE.teal, ink: INK },
  { fill: PALETTE.navy, ink: INK },
  { fill: PALETTE.slate, ink: INK },
]);

/* Couleur FIXE par type d'alerte : un même type garde la même couleur sur
   toutes les pages (actives comme résolues). Le CPU est le vert du succès. */
const ALERT_TYPE_FILLS = Object.freeze([
  ["SANTE_BATTERIE", PALETTE.navy],
  ["BATTERIE", PALETTE.slate],
  ["TEMPERATURE", PALETTE.amber],
  ["STOCKAGE", PALETTE.teal],
  ["TACHE_PRINT", PALETTE.teal],
  ["EVENEMENTS", PALETTE.slate],
  ["CPU", PALETTE.mint],
  ["RAM", PALETTE.red],
]);

const ALERT_OTHER_FILLS = [PALETTE.slate, PALETTE.teal, PALETTE.navy, PALETTE.amber];

/** Couleur stable d'un type d'alerte (libellé déjà débarrassé de « ALERTE_ »). */
export function alertFill(label) {
  const cle = String(label || "").toUpperCase().replace(/^ALERTE_/, "");
  for (const [motif, couleur] of ALERT_TYPE_FILLS) {
    if (cle.includes(motif)) return couleur;
  }
  let hash = 0;
  for (let i = 0; i < cle.length; i += 1) hash = (hash + cle.charCodeAt(i)) % 997;
  return ALERT_OTHER_FILLS[hash % ALERT_OTHER_FILLS.length];
}

/** Normalise un type d'événement backend (« CRASH_TYPE_KERNEL », « EC »…). */
export function eventTypeKey(type) {
  const t = String(type || "").toUpperCase().replace(/^CRASH_TYPE_/, "");
  if (t.includes("KERNEL")) return "KERNEL";
  if (t.includes("EMBEDDED") || t.includes("CONTROLLER") || t === "EC") return "EMBEDDED_CONTROLLER";
  if (t.includes("BROWSER")) return "BROWSER";
  if (t === "APP" || t.endsWith("_APP")) return "APP";
  if (t.includes("ARRET")) return "ARRET_ANORMAL";
  if (t.includes("DEMARRAGE")) return "RAPPORT_AU_DEMARRAGE";
  return null;
}

/** Couleur d'un type d'événement : { fill, ink }. */
export function eventTypeStyle(type) {
  const key = eventTypeKey(type);
  return (key && EVENT_TYPE_STYLES[key]) || EVENT_TYPE_FALLBACK;
}

/** Ajoute un canal alpha à un hex #RRGGBB (même couleur, transparence). */
export function withAlpha(hex, alpha) {
  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255)
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();
  return `${hex}${a}`;
}
