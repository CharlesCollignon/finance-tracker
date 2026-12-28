import type { BlogCopy } from "./blog-copy";

/** « Le blog », en français — et les guides n'existent que dans cette langue. */
export const blogCopyFr: BlogCopy = {
  meta: {
    title: "Le blog",
    description:
      "Des guides pratiques pour comprendre votre argent en France : le jour de lecture, le bilan du mois, le PEA, le CTO, l’assurance-vie et le PER.",
  },
  intro:
    "Ce qui se passe sur vos comptes, expliqué comme on l’expliquerait à un ami. Personne ici ne vous dira quoi acheter.",
  rubriques: { mois: "Votre mois", placements: "Vos placements" },
  minutes: "{minutes} min",
  updated: "mis à jour le {date}.",
  frenchOnly: "Ce guide n’existe qu’en français.",
  toc: "Dans ce guide",
  next: "Guide suivant",
  disclaimer:
    "Ce guide raconte comment les choses marchent. Ce que vous en faites vous appartient.",
  question: {
    heading: "Une question ?",
    body: "Quelqu’un est sans doute passé par là avant vous. Dans Entraide, les personnes qui utilisent Pluclair se répondent entre elles.",
    enter: "Entrer dans Entraide",
    unclear:
      "Quelque chose n’est pas clair, ou pas juste ? Dites-le-nous : c’est comme ça que les guides s’améliorent.",
    ask: "La poser dans Entraide",
    write: "Nous écrire",
  },
};
