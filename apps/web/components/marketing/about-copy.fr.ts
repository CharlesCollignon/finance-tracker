import type { AboutCopy } from "./about-copy";

/**
 * La page « À propos », en français — la langue où tout le monde arrive.
 *
 * Écrite à la première personne, par le propriétaire, avec les règles du
 * fichier anglais : seulement ce qui est vrai et vérifiable (les dates sont
 * celles du dépôt), et « gratuit » dit exactement, le prix de l’option à
 * côté du mot.
 */
export const aboutCopyFr: AboutCopy = {
  meta: {
    title: "À propos",
    description:
      "Charles Collignon, engineering manager à Paris, a construit Pluclair pour suivre son propre argent. Gratuit, en bêta ouverte.",
  },

  hero: {
    status: "Bêta ouverte, sur Android et sur le web",
    titleLines: ["Bonjour,", "je suis Charles."],
    intro:
      "Je suis engineering manager, quelque part entre le produit et le design, dans une start-up de macroéconomie à Paris. Et à côté, je construis Pluclair.",
    portraitAlt:
      "Charles Collignon sourit, une canette à la main, devant une supérette",
  },

  why: "Je n’ai pas fait Pluclair pour gagner de l’argent. Je l’ai fait pour savoir où passe le mien.",

  letter: {
    heading: "Pourquoi Pluclair",
    paragraphs: [
      "Je voulais voir au même endroit ce qui rentre, ce qui sort, ce que je mets de côté et ce que je place. Et pouvoir vérifier, chaque mois, que tout ça colle avec ma banque. Alors je l’ai construit.",
      "Je m’en sers tous les jours, avec mes propres comptes. C’est encore la meilleure façon que je connaisse de savoir ce qui marche, et ce qui agace.",
      "Pluclair n’a rien à vous vendre. Pas de pub, pas de produit glissé sous vos yeux, et vos données ne sont revendues à personne. S’il vous aide à y voir plus clair, il a fait son travail.",
    ],
    signature: "Charles",
  },

  hats: {
    heading: "Trois métiers, une app",
    intro:
      "La journée, je fais travailler ensemble des ingénieurs, du produit et du design. Sur Pluclair, les trois, c’est moi.",
    items: [
      {
        title: "Ingénierie",
        body: "Un site, une app mobile, et un seul endroit où se font les calculs. Le chiffre que vous lisez sur le téléphone est le même sur l’ordinateur.",
      },
      {
        title: "Produit",
        body: "Surtout, décider de ce qui n’y entre pas. Pas de score, pas de pub, rien à acheter. Et ce qui reste doit servir, sinon je l’enlève.",
      },
      {
        title: "Design",
        body: "Une couleur par page, un seul grand chiffre, et rien qui clignote pour attirer votre œil.",
      },
    ],
  },

  run: {
    heading: "Tout a commencé un 15 juin",
    note: "Plus de 1 200 modifications du code depuis, et vous pouvez toutes les lire sur GitHub.",
    items: [
      {
        date: "15 juin",
        title: "La première ligne de code",
        body: "Un tableau de bord, quelques catégories, et les opérations qui reviennent chaque mois.",
      },
      {
        date: "23 juillet",
        title: "L’app mobile",
        body: "Le même compte, dans la poche.",
      },
      {
        date: "11 août",
        title: "Il a enfin un nom",
        body: "Pluclair, parce que l’idée était d’y voir plus clair.",
      },
      {
        date: "2 septembre",
        title: "Le bilan du mois",
        body: "Le mois se compare au solde de la banque, et ce qui a filé apparaît.",
      },
      {
        date: "2 octobre",
        title: "L’immobilier",
        body: "Un logement, ses prêts, et la part qui est déjà à vous.",
      },
      {
        date: "9 octobre",
        title: "À deux",
        body: "Un espace commun pour le compte joint, et chacun garde le sien.",
      },
      {
        date: "10 octobre",
        title: "Questions",
        body: "On demande où part l’argent, et on creuse à partir de là.",
      },
      {
        date: "13 octobre",
        title: "Les relevés de votre banque",
        body: "Un PDF, un fichier, même une capture d’écran, et le mois se remplit.",
      },
      {
        date: "28 décembre",
        title: "Trois pages",
        body: "Mois, Patrimoine et Demain. Tout Pluclair, redessiné pour y tenir.",
      },
      {
        date: "Aujourd’hui",
        title: "Et ça continue",
        body: "Pluclair est ouvert à tout le monde, gratuit, et toujours en chantier.",
      },
    ],
  },

  bill: {
    heading: "L’addition",
    intro:
      "Pluclair est gratuit. La seule chose qui se paie à part, c’est une IA de votre choix, si vous en voulez une. Et ça ne passe jamais par moi.",
    rows: [
      {
        label: "Pluclair",
        detail: "Le site, l’app, tout ce qu’ils savent faire",
        amount: "0 €",
      },
      {
        label: "Une IA, si vous en voulez une",
        detail:
          "Sur votre propre compte OpenRouter, avec Mistral, ChatGPT ou Claude",
        amount: "quelques centimes la question",
      },
    ],
    totalLabel: "Ce que Pluclair encaisse",
    footnote:
      "Aucune commission : ces centimes vont à OpenRouter, et Pluclair n’en voit pas la couleur.",
  },

  beta: {
    heading: "À vous d’essayer",
    body: "C’est une bêta : tout marche, je m’en sers chaque jour, et des choses bougent encore. Si quelque chose cloche, écrivez-moi. C’est moi qui lis.",
    download: "Télécharger pour Android ou iPhone",
    web: "Commencer sur le web",
    openApp: "Ouvrir Pluclair",
    write: "M’écrire",
    source: "Lire le code sur GitHub",
  },
};
