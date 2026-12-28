import type { rulesEn } from "./rules.en";

/** The French half of `rules.en.ts`, mounted by `fr.ts` as `rules`. */
export const rulesFr: typeof rulesEn = {
  title: "Règles de rangement",
  intro:
    "Une ligne qui contient ces mots est rangée là, à chaque fois — avant tout ce que l'application a appris seule.",
  empty: "Pas encore de règle",
  emptyBody:
    "Écrivez-en une depuis «\u00A0À vérifier\u00A0» avec «\u00A0Toujours ranger ici\u00A0», ou ici, avec les mots à trouver et la catégorie où ils vont.",
  words: "Mots à trouver",
  wordsPlaceholder: "ex. NAVIGO",
  wordsTooShort: "Deux caractères au moins",
  wordsTooLong: "Quatre-vingts caractères au plus",
  category: "Catégorie",
  direction: "Argent",
  directionOut: "Qui sort",
  directionIn: "Qui rentre",
  add: "Ajouter la règle",
  adding: "Ajout…",
  added: "Règle ajoutée",
  delete: "Supprimer",
  deleteNamed: "Supprimer la règle «\u00A0{words}\u00A0»",
  deleted: "Règle supprimée",
  edit: "Modifier",
  editNamed: "Modifier la règle «\u00A0{words}\u00A0»",
  save: "Enregistrer",
  saving: "Enregistrement…",
  saved: "Règle enregistrée",
  alreadyExists: "Une règle avec ces mots existe déjà",
  applied: { one: "{count} ligne rangée", other: "{count} lignes rangées" },
  appliedNone: "Aucune ligne rangée pour l'instant",
  from: "D'après «\u00A0{line}\u00A0»",
  always: "Toujours ranger ici",
  alwaysHint: "Écrit une règle avec ces mots : «\u00A0{words}\u00A0»",
  ruleWritten: "Règle écrite : «\u00A0{words}\u00A0» → {category}",
  link: "Règles de rangement",
  linkHint: "Les mots que vous avez décidés, et où ils vont",
};
