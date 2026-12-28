/**
 * The words in the sample month, in French.
 *
 * Text only. Every figure stays in `./landing-sample` and is shared by both
 * languages, because the pages agree with each other — the calendar's dots are
 * the Journal's rows, the spend split sums to `expenses` — and a second copy
 * of the numbers is a second place for them to stop agreeing.
 *
 * The merchant names are localised too, and that is a choice rather than an
 * oversight: they are illustration, not data. A French visitor recognising
 * "Carrefour" and "EDF" reads the mock as a ledger; one reading "Landlord"
 * reads it as a translation.
 */
export const landingSampleFr = {
  monthLabel: "mars 2026",

  /** In the order `landingSample.transactions` holds them. */
  transactions: [
    { name: "Acme SAS", meta: "Salaire" },
    { name: "Propriétaire", meta: "Loyer" },
    { name: "Carrefour", meta: "Courses" },
    { name: "Fonds d'urgence", meta: "Épargne" },
    { name: "DCA PEA", meta: "Investissements" },
    { name: "Électricité", meta: "Charges", dayLabel: "Aujourd'hui" },
  ],

  /** In the order `landingSample.ledger` holds them. */
  ledger: [
    { name: "Électricité", meta: "Charges" },
    { name: "Librairie", meta: "Loisirs" },
    { name: "Billet de train", meta: "Transports" },
    { name: "Marché", meta: "Courses" },
    { name: "Netflix", meta: "Abonnements" },
    { name: "Le Bistrot", meta: "Restaurants" },
    { name: "DCA PEA", meta: "Investissements" },
    { name: "Fonds d’urgence", meta: "Épargne" },
    { name: "Monoprix", meta: "Courses" },
    { name: "Free", meta: "Internet" },
    { name: "Carrefour", meta: "Courses" },
    { name: "Pharmacie", meta: "Santé" },
    { name: "DCA PEA", meta: "Investissements" },
    { name: "Propriétaire", meta: "Logement" },
    { name: "Acme SAS", meta: "Salaire" },
    { name: "Fleuriste", meta: "Cadeaux" },
    { name: "Pizzeria", meta: "Restaurants" },
  ],

  /** In the order `landingSample.templates` holds them. */
  recurring: [
    { name: "Salaire" },
    { name: "Loyer" },
    { name: "DCA PEA" },
    { name: "Netflix" },
    { name: "Fonds d'urgence" },
    { name: "Internet" },
    { name: "Mutuelle" },
  ],

  close: { monthLabel: "février 2026" },

  property: { name: "Studio, Lyon 7e" },

  questions: {
    exchanges: [
      {
        question: "J’ai dépensé combien en courses ce mois-⁠ci ?",
        answer:
          "**{spent}** depuis le début de mars. C’est {gap} de moins qu’en février au même jour, où vous en étiez à {before}.\n\n- C’est ce qui vous coûte le plus après le logement ({housing}).\n- À ce rythme, mars finirait autour de {pace}.",
      },
      {
        question: "C’est quoi, mon plus gros abonnement ?",
        answer:
          "Netflix, à **{netflix}** par mois. C’est aussi le seul, et sur un an, ça fait {netflixYear}.",
      },
    ],
  },

  spendByCategory: [
    "Logement",
    "Courses",
    "Transports",
    "Charges",
    "Tout le reste",
  ],
};
