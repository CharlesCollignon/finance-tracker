import type { mixEn } from "./mix.en";

/** The French half of `mix.en.ts`, mounted by `fr.ts` as `mix`. */
export const mixFr: typeof mixEn = {
  month: "Mois",
  wealth: "Patrimoine",
  ahead: "Demain",
  waits: "quelque chose vous attend",
  back: "Retour",

  raise: "Ouvrir",
  lower: "Refermer",
  edit: "Modifier",
  remove: "Supprimer",
  refresh: "Actualiser",
  checked: "Dernière vérification {age}",
  seeAll: { one: "{count} de plus", other: "{count} de plus" },
  seeLess: "Réduire",

  expected: "Prévu le {date}\u00A0: {amount}",
  expectedEnd: "Prévu le {date}",
  heldOn: "Au {date}",
  plannedOn: "Prévu le {date}",
  netSoFar: "Ce mois-ci à ce jour",
  netEnd: "Sur le mois",
  curveLabel: "Le compte au fil du mois",

  untilTheEnd: "D'ici le {date}",
  monthDetail: "Le mois en détail",
  search: "Chercher",
  tileCategories: "Catégories",
  tileDetail: "Détail",
  tilePlan: "Le Plan",
  tileRecurring: "Récurrents",
  tileAsk: "Demander",
  tileHide: "Masquer",
  tileShow: "Afficher",
  tileAddAccount: "Ajouter",
  nothingYet: "Rien d'enregistré ce mois-ci.",

  withAccount: "dont {amount} sur le compte courant",
  withoutAccount: "Sans le compte courant, dont le solde n'est pas connu",
  savings: "Épargne",
  investments: "Placements",
  property: "Immobilier",
  startWealth: "Ajouter un compte",
  accounts: "Comptes",
  yours: "{share} à vous",
  yourPart: "Votre part",
  owed: "{amount} encore dus à la banque",
  setAside: "{amount} mis de côté chaque mois",
  line: "Ligne",
  priceYear: "Cours sur un an",
  gain: "Gain",

  inYears: {
    one: "Dans {count} an, en euros d'aujourd'hui, entre {low} et {high}",
    other: "Dans {count} ans, en euros d'aujourd'hui, entre {low} et {high}",
  },
  readYear: {
    one: "Dans {count} an, entre {low} et {high}",
    other: "Dans {count} ans, entre {low} et {high}",
  },
  readAt: "{when}, entre {low} et {high}",
  today: "Aujourd'hui",
  history:
    "Au départ médian depuis 1970\u00A0; huit départs sur dix ont fini entre ces deux montants. Le passé ne promet rien.",
  planDetail: "Le Plan en détail",
  allRecurring: "Tous les récurrents",
  toConfirm: {
    one: "{count} mouvement à confirmer sur la page Mois",
    other: "{count} mouvements à confirmer sur la page Mois",
  },
  closeMonth: "Faire le bilan du mois",
  welcomeBody:
    "Deux minutes maintenant, et la page Mois affichera de vrais chiffres au lieu de zéros.",
  leftJoint: "Reste chaque mois",
  removeRecurring: "Supprimer «\u00A0{name}\u00A0»\u00A0?",
};
