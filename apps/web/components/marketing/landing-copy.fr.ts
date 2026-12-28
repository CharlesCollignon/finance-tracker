import type { LandingCopySections, LandingPageCopy } from "./landing-copy";
import type { LandingPageId } from "./landing-copy";

/**
 * Every word on the marketing site, in French — the language everyone
 * starts in.
 *
 * A file of its own rather than entries in the message catalogue, for the
 * reason the English file gives about itself: the voice only holds if it can
 * be read in one sitting. Its three rules apply here unchanged, and are worth
 * restating because a translation is where they are easiest to lose:
 *
 *   Écrire pour quelqu'un qui n'est pas du métier. Des phrases courtes, des
 *   mots de tous les jours, un exemple concret par idée — « les courses, le
 *   resto » — et les noms des écrans tels que l'application les affiche.
 *
 *   Say the mechanism, not the benefit. « Recopiez le solde affiché par
 *   votre banque » se vérifie ; « une clarté sans effort », non.
 *
 *   Never promise what the app does not do. Ce qui n'est pas encore ouvert à
 *   tous — l'application mobile, tant qu'aucun store ni l'APK du site ne
 *   l'a — est dit une fois, sous « Bientôt », au futur. La banque en est
 *   sortie quand elle s'est ouverte à tous (octobre 2026).
 *
 * The nouns come from the app, not from the dictionary: « Le point »,
 * « Journal », « Récurrents », « Placements », « Clôture du mois ». A landing
 * page that names a feature differently from the app is one that mis-sold it.
 */
export const landingCopyFr: LandingCopySections & {
  pages: Record<LandingPageId, LandingPageCopy>;
} = {
  hero: {
    titleLines: ["Votre argent,", "plus clair", "chaque mois"],
    tagline:
      "Vos revenus, vos dépenses, votre épargne et vos placements au même endroit. Ce qui revient chaque mois s’écrit tout seul, et une fois par mois, Pluclair compare avec votre banque pour retrouver ce qui a filé.",
    lead: "On sait à peu près ce qu’on gagne. Ce qu’on dépense, beaucoup moins. Pluclair met vos comptes, votre épargne et vos placements au même endroit, et vous montre chaque mois ce qui a filé sans que vous l’ayez vu passer.",
    note: "C’est gratuit, sans carte bancaire et sans connecter votre banque.",
    phone: {
      label: "L’application, à essayer",
      planned: "Prévu le {date} : {amount}",
      onAccount: "dont {amount} sur le compte courant",
      between: "Dans 10 ans, en euros d’aujourd’hui, entre {low} et {high}",
      tiles: ["Calendrier", "Catégories", "Détail", "Chercher"],
      left: "Reste chaque mois",
      spending: "Dépenses",
      savings: "Épargne",
      investments: "Placements",
      rest: "Reste",
      links: ["Le Plan", "Récurrents"],
    },
  },

  how: {
    heading: "Comment ça marche",
    steps: [
      {
        title: "Notez",
        body: "En sortant de Carrefour, vous tapez 64,20 €. Pluclair se souvient que ce sont des courses, et c’est fini. Pas envie de noter ? Donnez-lui le relevé de votre banque.",
      },
      {
        title: "Laissez revenir",
        body: "Le loyer, le salaire, Netflix : vous les écrivez une fois, et ils reviennent tout seuls, mois après mois. Si un abonnement augmente en douce, vous le saurez.",
      },
      {
        title: "Vérifiez",
        body: "Une fois par mois, vous recopiez le solde affiché par votre banque. Pluclair compare, et vous dit combien est parti sans laisser de trace. Du liquide, un café, une carte oubliée : ça finit par se voir.",
      },
      {
        title: "Demandez",
        body: "« Où part mon argent depuis janvier ? » Posez la question comme elle vous vient. L’IA de votre choix va chercher dans vos chiffres et vous répond avec des phrases.",
      },
    ],
    note: {
      name: "Dépense",
      where: "Où",
      shop: "Carrefour",
      like: "Comme la dernière fois :",
      categories: ["Courses", "Restaurants", "Transports", "Maison"],
      statement: "Ou le relevé de votre banque, tel quel :",
    },
    repeat: { name: "Reste chaque mois", day: "le {day}" },
    check: {
      drag: "Faites glisser le solde : l’écart, c’est ce que personne n’a noté.",
    },
    ask: {
      question: "J’ai dépensé combien en courses ce mois-⁠ci ?",
      answer:
        "{spent} depuis le début de mars. C’est {gap} de moins qu’en février au même jour, où vous en étiez à {before}.",
      more: "Et c’est votre deuxième poste de dépenses, juste après le logement.",
      note: "Les chiffres sont calculés par Pluclair, les phrases par l’IA. Elle tourne sur votre propre compte : Mistral, ChatGPT ou Claude.",
    },
  },

  figure: {
    heading: "Ce qu’il vous reste, vraiment",
    title: "Il vous reste, jusqu’au {date}",
    perDay: "soit {amount} par jour",
    balance: "C’est ce qu’affiche votre banque",
    less: "Moins les charges d’ici le {date}",
    yours: "À vous",
    charges: "Charges d’ici le {date}",
    marge: "Marge pour le non-noté",
    body: "Le solde de votre banque ne dit pas tout : le loyer n’est peut-être pas encore parti. Pluclair retire ce qui doit sortir avant votre prochain revenu, garde un peu de marge pour ce qu’on oublie toujours de noter, et vous donne le reste. C’est une soustraction, pas un conseil.",
    spend: "Notez une dépense, le chiffre suit. Essayez :",
    spends: [
      { name: "Courses", amount: 64 },
      { name: "Restaurant", amount: 31 },
      { name: "Cinéma", amount: 18 },
      { name: "Billet de train", amount: 72 },
    ],
  },

  wealth: {
    heading: "Patrimoine",
    at: "Patrimoine, fin {month}",
    body: "Un livret ici, un PEA là, un prêt qui baisse doucement : séparément, ça ne raconte pas grand-chose. Ensemble, c’est tout le chemin parcouru. Les cours se mettent à jour tout seuls, et aucun ordre ne part jamais d’ici.",
    curve: "Votre patrimoine mois par mois depuis 2020",
    cards: {
      savings: {
        name: "Épargne",
        say: "L’argent que vous pouvez sortir demain matin.",
        livret: "Livret A",
        monthly: "Mis de côté chaque mois",
        room: "Encore de la place",
      },
      property: {
        name: "Immobilier",
        say: "La part du studio qui est vraiment à vous, une fois le prêt retiré.",
        sales: "D’après {count} ventes autour",
        owed: "Reste à rembourser",
      },
      investments: {
        name: "Placements",
        say: "Ce que vous avez, et ce que vous y avez gagné.",
        pea: "PEA",
        cto: "Compte-titres",
        crypto: "Crypto",
      },
    },
  },

  never: {
    heading: "Trois choses que Pluclair ne fera jamais",
    items: [
      {
        title: "Toucher à votre argent",
        body: "Pas un virement, pas un paiement. Pluclair n’est même pas relié à votre banque.",
      },
      {
        title: "Décider à votre place",
        body: "Pas de note, pas de leçon. Vous avez les chiffres et d’où ils viennent, la suite vous regarde.",
      },
      {
        title: "Vous vendre quelque chose",
        body: "C’est gratuit et sans pub. Vos données ne sont vendues à personne, et vous effacez tout quand vous voulez.",
      },
    ],
  },

  ahead: {
    inOneYear: "Et dans un an ?",
    inYears: "Et dans {count} ans ?",
    oneYear: "1 an",
    years: "{count} ans",
    between: "en euros d’aujourd’hui, entre {low} et {high}",
    chart:
      "La trajectoire du milieu, et la fourchette où finissent huit départs sur dix",
    past: "Personne ne connaît l’avenir, Pluclair non plus. Mais on connaît le passé : vos comptes sont rejoués sur tout ce que les marchés ont traversé depuis 1970, les belles années comme les krachs.",
    reading:
      "Le grand chiffre, c’est le départ du milieu, et huit départs sur dix finissent dans la fourchette. Mettez un peu plus de côté chaque mois et la courbe bouge. Rien ne quitte vos comptes pour autant.",
  },

  around: {
    heading: "Et tout ce qu’il y a autour",
    items: [
      {
        id: "together",
        name: "À deux",
        title: "Le compte joint, et le vôtre",
        body: "Vous partagez le compte joint, ses charges, le logement. Le reste de votre argent, l’autre ne le voit jamais.",
        link: "Voir l’espace commun",
      },
      {
        id: "questions",
        name: "Questions",
        title: "Demandez avec vos mots",
        body: "« Combien de restaurants ce mois-ci ? » L’IA de votre choix répond avec les chiffres de Pluclair, sur votre propre compte.",
        link: "Voir Questions",
      },
      {
        id: "year",
        name: "Votre année",
        title: "Douze mois, relus en janvier",
        body: "Chaque janvier, votre année en quelques chiffres. À garder pour vous, ou à partager en image.",
        link: "",
      },
      {
        id: "search",
        name: "Chercher",
        title: "Tous vos mois d’un coup",
        body: "C’était quand déjà, ce dentiste ? Un commerce, un montant, une catégorie, et tous vos mois répondent.",
        link: "",
      },
      {
        id: "alerts",
        name: "Le récap du lundi",
        title: "Votre semaine, en une notification",
        body: "Un mot le lundi sur la semaine passée. Et un autre avant un découvert, plutôt qu’après.",
        link: "",
      },
      {
        id: "privacy",
        name: "Masquer",
        title: "Flouté d’un geste",
        body: "Dans le train ou au bureau, un geste floute tous les montants. Remontez la page : c’est fait ici aussi.",
        link: "",
      },
      {
        id: "rules",
        name: "Vos règles",
        title: "Toujours ranger ici",
        body: "Dites une fois où va la cantine, et elle ira toujours là. Vos règles passent avant tout ce que Pluclair a appris.",
        link: "",
      },
      {
        id: "receipts",
        name: "Le ticket",
        title: "Un paiement, deux catégories",
        body: "Les courses et un cadeau sur le même ticket ? Coupez le paiement en parts, et gardez le ticket derrière.",
        link: "",
      },
      {
        id: "operations",
        name: "Dividendes et frais",
        title: "Ce qui se passe dans chaque compte",
        body: "Une vente, un dividende, des frais : vous les notez, ou vous donnez l’export de votre courtier. Les plus-values se comptent par année.",
        link: "",
      },
      {
        id: "rhythms",
        name: "Tous les rythmes",
        title: "Chaque trimestre, ou en trois fois",
        body: "L’assurance tombe deux fois par an, le canapé se paie en trois fois, l’électricité varie. Vos récurrents suivent.",
        link: "",
      },
      {
        id: "palette",
        name: "Cmd+K",
        title: "Un raccourci pour tout",
        body: "Sur l’ordinateur, deux touches pour ajouter, demander ou aller n’importe où. Tapez un montant, la dépense s’ouvre déjà remplie.",
        link: "",
      },
    ],
  },

  faq: {
    heading: "Vos questions",
    items: [
      {
        question: "C’est payant ?",
        answer:
          "Non. Pluclair est gratuit, et on ne vous demande pas de carte bancaire. Une seule chose se paie, et jamais à Pluclair : si vous voulez que l’IA écrive vos lectures ou réponde à vos questions, elle passe par votre propre compte OpenRouter. Vous y choisissez Mistral, ChatGPT ou Claude, et chaque réponse coûte quelques centimes.",
      },
      {
        question: "Faut-il connecter sa banque ?",
        answer:
          "Non, et Pluclair ne se connecte à aucune banque. Vous notez vos opérations vous-même, ou vous importez le relevé que votre banque vous donne (CSV, Excel, OFX, PDF…). Une fois par mois, vous recopiez le solde affiché sur votre compte, et c’est tout ce qu’il faut pour faire le bilan.",
      },
      {
        question: "Pluclair peut-il toucher à mon argent ?",
        answer:
          "Non, jamais. Il ne sait faire ni virement ni paiement, et il n’est relié à aucune banque.",
      },
      {
        question: "Où vont mes données ?",
        answer:
          "Elles restent sur des serveurs en Europe, derrière votre connexion. Personne d’autre ne peut les lire, sauf la personne que vous invitez vous-même dans un espace commun. Rien n’est revendu, et le jour où vous voulez tout effacer, vous effacez tout.",
      },
      {
        question: "Que voit l’IA ?",
        answer:
          "Seulement les chiffres de la page que vous lui demandez de lire, ou ceux dont votre question a besoin : des totaux, des noms de catégories, les lignes de vos placements, et votre question telle que vous l’avez tapée. Jamais votre nom, votre e-mail ni vos identifiants bancaires. Et tant que vous ne demandez rien, rien ne part.",
      },
      {
        question: "Peut-on l’utiliser à deux ?",
        answer:
          "Oui. Vous invitez l’autre dans un espace commun pour le compte joint, et vous voyez tous les deux ce que vous partagez. Chacun garde à côté un espace personnel que l’autre ne voit jamais, et vous choisissez comment se répartissent les dépenses communes.",
      },
      {
        question: "Je peux regarder avant de créer un compte ?",
        answer:
          "Oui, avec « Essayer la démo » : Pluclair s’ouvre sur neuf mois d’un budget inventé, avec ses récurrents, ses placements et ses clôtures. Vous pouvez tout regarder sans rien abîmer, et il est refait chaque nuit pour le mois en cours.",
      },
      {
        question: "Je peux masquer mes chiffres en public ?",
        answer:
          "Oui, un geste floute tous les montants à l’écran. C’est bien pratique dans le train.",
      },
      {
        question: "Je peux aussi apporter le relevé de mon courtier ?",
        answer:
          "Oui. Sur chaque compte de placement, « Opérations » lit l’export de votre courtier (un CSV ou un tableur) : ce que vous avez acheté ou vendu, les dividendes, les frais. Vous voyez tout avant que ce soit ajouté, et rien n’est ajouté deux fois. Analyse donne ensuite les dividendes et les plus-values réalisées par année, premier entré premier sorti.",
      },
    ],
  },

  finalCta: {
    headingLines: ["Commencez", "par ce", "mois-ci"],
    body: "Un salaire, un loyer, et ce dont vous vous souvenez. Ça prend quelques minutes, et le reste viendra au fil des jours.",
    phones: "Sur Android et iPhone",
  },

  pages: {
    bearing: {
      title: "Le point",
      body: "Où vous en êtes aujourd’hui, et comment le mois va finir.",
      utility:
        "« Il me reste combien ? » C’est la première chose qu’on veut savoir. Vous ouvrez Pluclair, et c’est écrit en grand : ce qu’il y a sur votre compte maintenant, et ce qu’il y aura à la fin du mois, une fois le loyer et le reste passés.",
      steps: [
        {
          title: "Deux chiffres, pas plus",
          body: "Votre solde du jour, et celui de la fin du mois. Le second n’a rien d’une prédiction : c’est votre solde, moins ce que vous savez devoir payer, plus ce que vous attendez.",
        },
        {
          title: "Le mois d’un coup d’œil",
          body: "Une ligne, jour après jour : pleine jusqu’à aujourd’hui, en pointillé ensuite. On voit tout de suite le jour où ça va être un peu juste.",
        },
        {
          title: "Où c’est parti",
          body: "Les dépenses du mois par catégorie, de la plus grosse à la plus petite. Un appui sur l’une d’elles, et vous voyez les achats qu’il y a dedans.",
        },
        {
          title: "Ce qui vous attend",
          body: "Un solde à recopier, une ligne à confirmer : quand Pluclair a besoin de vous, il le dit en haut de la page. Le reste du temps, il vous laisse tranquille.",
        },
      ],
    },
    ledger: {
      title: "Journal",
      body: "Tout ce qui entre et tout ce qui sort, en calendrier, en liste ou par catégorie.",
      utility:
        "Le café de ce matin, le salaire, le train de la semaine dernière : tout est là, que vous l’ayez noté, que ça revienne tout seul chaque mois, ou que ça vienne du relevé de votre banque.",
      steps: [
        {
          title: "Il propose, vous décidez",
          body: "Rangez deux fois votre boulangerie dans Courses, et la fois d’après, Pluclair vous le propose. S’il se trompe, vous corrigez, et il retient.",
        },
        {
          title: "Ou apportez votre relevé",
          body: "Le fichier que donne votre banque, tel quel : CSV, Excel, OFX, PDF… Ce qui est déjà noté n’est pas ajouté deux fois, et vous avez un mois pour annuler un import.",
        },
        {
          title: "Toujours ranger ici",
          body: "La cantine, c’est toujours Restaurants ? Dites-le une fois. Chaque ligne qui contient ces mots ira là, avant tout ce que Pluclair a appris.",
        },
        {
          title: "Un paiement, deux catégories",
          body: "Les courses et le cadeau d’anniversaire sur le même ticket ? Coupez le paiement en parts, et gardez le ticket derrière. Si vous avez branché une IA, elle peut le lire pour vous.",
        },
      ],
    },
    charges: {
      title: "Récurrents",
      body: "Le salaire, le loyer, les abonnements : écrits une fois, ajoutés chaque mois.",
      utility:
        "Le loyer tombe le 5, Netflix le 15, l’assurance deux fois par an. Écrivez-les une fois, et ils s’ajoutent le jour venu, sans que vous ayez à y penser.",
      steps: [
        {
          title: "À leur rythme",
          body: "Chaque mois, chaque trimestre, certains mois seulement, ou en trois fois. L’électricité n’est jamais la même ? Donnez une estimation, vous corrigerez quand la facture arrive.",
        },
        {
          title: "Ajouté le jour venu",
          body: "Chaque échéance arrive comme une ligne ordinaire, que vous pouvez modifier. Si vous l’avez déjà corrigée à la main, Pluclair n’y touche plus.",
        },
        {
          title: "Un mois sans",
          body: "La salle de sport ferme en août ? Sautez l’échéance, et seul ce mois-là s’en passe. Les suivantes reviennent comme d’habitude.",
        },
        {
          title: "Le loyer a changé",
          body: "Vous changez le montant une fois, et tous les mois à venir suivent. Le mois en cours ne bouge que si vous le dites.",
        },
      ],
    },
    plan: {
      title: "Plan",
      body: "Où vos comptes peuvent aller, d’après ce que les marchés ont vraiment fait.",
      utility:
        "Et si vous continuiez comme ça ? Pluclair prend vos comptes tels qu’ils sont, et les rejoue sur tout ce que les marchés ont traversé depuis 1970. Vous voyez où ça peut mener, dans un an, dix ans ou trente, en euros d’aujourd’hui.",
      steps: [
        {
          title: "Des centaines de départs",
          body: "Janvier 1970, février 1970, et ainsi de suite : chaque mois est un départ possible. Le grand chiffre est celui du milieu, huit départs sur dix finissent dans la fourchette, et le pire est nommé aussi.",
        },
        {
          title: "Les comptes qui la font",
          body: "Sous la courbe, chaque compte : ce qu’il y a dessus, ce que vous y mettez chaque mois, ce que son histoire a rapporté. Changez un chiffre, la courbe suit.",
        },
        {
          title: "Vos paliers",
          body: "10 000 €, 50 000 €, 100 000 € : les montants ronds que votre épargne franchira, et vers quand.",
        },
        {
          title: "Votre matelas",
          body: "Si vos revenus s’arrêtaient demain, combien de mois votre épargne paierait-elle le loyer et le reste ? On dort mieux en le sachant.",
        },
      ],
    },
    wallets: {
      title: "Placements",
      body: "PEA, assurance vie, compte-titres, crypto : ce que vous avez, et ce qu’il y a dedans.",
      utility:
        "Un PEA ici, une assurance vie là, un peu de crypto : vous notez ce que vous avez, une fois, et les cours font le reste. Aucun lien avec un courtier, et aucun ordre ne part jamais d’ici.",
      steps: [
        {
          title: "Vos lignes, côte à côte",
          body: "Tous vos comptes dans une seule liste : ce que vaut chaque ligne, ce que vous y avez gagné, et ce que le titre a fait de son côté. Deux pourcentages qu’on confond souvent.",
        },
        {
          title: "Ce qu’il y a dedans",
          body: "Deux fonds peuvent détenir les mêmes entreprises sans vous le dire. Pluclair les ouvre : les pays, les secteurs, les frais, et où est vraiment votre argent.",
        },
        {
          title: "Dividendes, ventes et frais",
          body: "Vous les notez, ou vous donnez l’export de votre courtier. Tout vous est montré avant d’être ajouté, et les plus-values se comptent par année.",
        },
        {
          title: "Demandez une relecture",
          body: "L’IA de votre choix relit l’ensemble et dit ce qu’elle remarque. Elle n’écrit aucun chiffre d’elle-même, et ne cite que des fonds d’une liste fermée.",
        },
      ],
    },
    property: {
      title: "Immobilier",
      body: "Ce que vaut votre bien, ce qu’il reste à rembourser, et la part qui est à vous.",
      utility:
        "C’est souvent ce qu’on a de plus gros, et ce qu’on regarde le moins. Pluclair estime votre bien d’après les ventes autour, suit le prêt mois après mois, et vous dit la part qui est vraiment à vous.",
      steps: [
        {
          title: "Ajoutez-le une fois",
          body: "L’adresse, le prix payé, la date, le prêt. La mensualité rejoint vos récurrents toute seule, et votre mois la compte déjà.",
        },
        {
          title: "Ce qu’il vaut",
          body: "Une estimation d’après les ventes enregistrées autour, avec la fourchette où elle se situe. Vous connaissez mieux votre rue ? Mettez votre propre chiffre.",
        },
        {
          title: "Depuis l’achat",
          body: "Votre prix d’achat, porté trimestre après trimestre par l’indice des prix du secteur. Vous voyez ce qu’il a pris, ou ce qu’il a perdu.",
        },
        {
          title: "À deux",
          body: "Vous avez acheté ensemble ? Chacun voit sa part, celle qui est écrite sur l’acte.",
        },
      ],
    },
    "month-close": {
      title: "Clôture du mois",
      body: "Un solde à recopier, et vous voyez ce qui est parti sans être noté.",
      utility:
        "Une fois par mois, Pluclair vous pose une seule question : il y a combien sur votre compte ? Il compare avec ce que vous avez noté, et vous montre ce qui est parti sans que personne ne l’écrive.",
      steps: [
        {
          title: "Choisissez votre jour",
          body: "Le même chaque mois, celui qui vous arrange. Pas forcément le dernier : avec une carte à débit différé, les achats du mois ne sont pas encore passés.",
        },
        {
          title: "Recopiez un solde",
          body: "Un seul, celui que votre banque affiche ce jour-là. La première fois sert de point de départ, et tout le reste se mesure à partir de là.",
        },
        {
          title: "Voyez ce qui manquait",
          body: "Ce qui est parti sans être noté, ce que vous avez vraiment gardé, et si c’est dans vos habitudes. Personne ne note tout, et ce n’est pas grave.",
        },
        {
          title: "Un chiffre, pas une note",
          body: "Pluclair ne dit pas si c’est bien ou mal. Il dit combien, et vous laisse en faire ce que vous voulez.",
        },
      ],
    },
    "month-read": {
      title: "Lectures écrites",
      body: "Quelques phrases sur votre mois. Les mots sont ceux de l’IA, les chiffres ceux de Pluclair.",
      utility:
        "Les chiffres, c’est bien. Quelques phrases qui disent ce qui en ressort, c’est souvent plus clair. L’IA de votre choix relit votre mois et vous l’écrit, et chaque montant vient de Pluclair, jamais d’elle.",
      steps: [
        {
          title: "Quand vous le demandez",
          body: "Une lecture s’écrit quand vous appuyez, jamais dans votre dos : sur le mois, sur une catégorie, ou sur vos placements.",
        },
        {
          title: "Ce qu’elle a remarqué",
          body: "Les constats d’abord, les suggestions à part, sous leur propre titre. Vous savez toujours ce qui est un fait et ce qui est une idée.",
        },
        {
          title: "Quelques centimes",
          body: "Elle tourne sur votre propre compte OpenRouter, avec Mistral, ChatGPT ou Claude, au choix. Vous payez le modèle, jamais Pluclair.",
        },
        {
          title: "Elle vieillit, et elle le dit",
          body: "Quand vos chiffres ont assez bougé, la lecture vous prévient qu’elle date. À vous d’en demander une nouvelle, ou pas.",
        },
      ],
    },
    questions: {
      title: "Questions",
      body: "Demandez avec vos mots, l’IA de votre choix répond avec vos chiffres.",
      utility:
        "Demandez comme vous demanderiez à un ami qui a vos comptes sous les yeux. L’IA de votre choix va chercher dans vos mois, vos catégories, votre épargne ou vos prêts, et vous répond avec des phrases.",
      steps: [
        {
          title: "À votre façon",
          body: "« Où part mon argent ? », puis « Et par rapport à l’an dernier ? » La conversation se souvient de ce qui vient d’être dit.",
        },
        {
          title: "Des chiffres vérifiés",
          body: "Vous voyez ce qu’elle consulte, au fur et à mesure. Les calculs passent par Pluclair, et un chiffre qu’il ne retrouve pas chez vous est souligné en pointillé.",
        },
        {
          title: "Elle explique, sans rien vendre",
          body: "Elle compare, elle simule, elle vous dit ce qu’est un PEA. Elle ne vous dira jamais quel placement acheter.",
        },
        {
          title: "Sur votre propre compte",
          body: "Vous branchez une fois un compte OpenRouter, et vous choisissez Mistral, ChatGPT ou Claude. Une question coûte en général quelques centimes, et les conversations s’effacent au bout de 30 jours.",
        },
      ],
    },
    together: {
      title: "Espace commun",
      body: "Le compte joint à deux, et votre argent à vous, qui reste à vous.",
      utility:
        "Le loyer, les courses, les vacances : ça se partage. Le reste, c’est à vous. Invitez l’autre dans un espace commun pour le compte joint, et chacun garde le sien à côté, que l’autre ne voit jamais.",
      steps: [
        {
          title: "Un lien, et c’est fait",
          body: "Vous envoyez un lien, l’autre vous rejoint. Les opérations du compte joint vont dans l’espace commun, plutôt que dans vos mois à chacun.",
        },
        {
          title: "Moi, ou Commun",
          body: "Une touche pour passer de votre argent à celui que vous partagez. Chaque ligne dit qui l’a ajoutée.",
        },
        {
          title: "Qui doit quoi",
          body: "Moitié-moitié, ou selon ce que chacun gagne : c’est vous qui fixez. Pluclair compte ce que chacun a payé face à sa part, mois par mois.",
        },
        {
          title: "Le logement aussi",
          body: "Un bien acheté ensemble, ses charges, la clôture du mois : ce qui est à deux vit au même endroit, et l’un ou l’autre peut s’en occuper.",
        },
      ],
    },
  },

  demos: {
    bearing: {
      heading: "Avancez dans le mois",
      hint: "Faites glisser les jours : le solde suit, et ce qui doit encore sortir fond peu à peu.",
      dayLabel: "Jour du mois",
      day: "Le {date}",
      leaving: "Encore à sortir",
      end: "À la fin du mois",
    },
    ledger: {
      heading: "Ça se range tout seul",
      hint: "Touchez un commerce : Pluclair retrouve sa catégorie, comme la dernière fois.",
      shops: [
        { shop: "Carrefour", category: "Courses" },
        { shop: "SNCF", category: "Transports" },
        { shop: "Le Bistrot", category: "Restaurants" },
        { shop: "Netflix", category: "Abonnements" },
      ],
      views: {
        heading: "Un mois, de trois façons",
        hint: "Les mêmes lignes à chaque fois. Le calendrier pour voir les jours serrés, la liste pour retrouver un achat, les catégories pour savoir où c’est parti.",
        tabs: ["Calendrier", "Liste", "Par catégorie"],
      },
    },
    charges: {
      heading: "Le mois se remplit tout seul",
      hint: "Faites défiler : le salaire, le loyer, Netflix, chacun se pose sur son jour.",
      left: "Ce qu’il reste, une fois tout passé",
    },
    "month-close": {
      heading: "Ce qui est passé entre les mailles",
      hint: "Faites glisser le solde affiché par votre banque : l’écart, c’est ce que personne n’a noté.",
      expected: "Ce que disent vos opérations",
      bank: "Ce qu’affiche votre banque",
      gap: "Parti sans être noté",
      none: "Tout y est, rien n’a été oublié",
    },
    "month-read": {
      heading: "Les chiffres sont les vôtres",
      hint: "Touchez un montant pour voir d’où il sort. L’IA choisit les mots, Pluclair met les chiffres.",
      sentence:
        "Un mois plutôt calme. Les courses en sont à {groceries} à douze jours de la fin, le loyer n’a pas bougé, toujours {housing}, et vous gardez {marge} de marge pour ce que vous oubliez de noter.",
      sources: {
        groceries: "Vos courses de mars",
        marge: "La marge que vous avez fixée",
        housing: "Le loyer, le 5 de chaque mois",
      },
      from: "Ce montant vient de",
    },
    plan: {
      heading: "Et si vous mettiez un peu plus ?",
      hint: "Choisissez une date, bougez ce que vous mettez de côté chaque mois, et regardez la courbe changer d’avis.",
      note: "Les comptes sont inventés, le calcul est celui de l’application. Et le passé ne promet rien.",
    },
    wallets: {
      heading: "Un fonds, ouvert en deux",
      hint: "On croit acheter le monde entier. Regardez où va vraiment l’argent d’un ETF MSCI World.",
      countriesTab: "Pays",
      sectorsTab: "Secteurs",
      countries: [
        "États-Unis",
        "Japon",
        "Royaume-Uni",
        "Canada",
        "France",
        "Ailleurs",
      ],
      sectors: [
        "Technologie",
        "Finance",
        "Santé",
        "Industrie",
        "Consommation",
        "Tout le reste",
      ],
      envelopes: {
        heading: "Chaque enveloppe a ses règles",
        hint: "Tirez une carte : ce que Pluclair suit pour vous, et ce que l’impôt en prend en 2026.",
        inApp: "Dans Pluclair",
        tax: "L’impôt, en 2026",
        items: {
          pea: {
            name: "PEA",
            full: "Plan d’épargne en actions",
            badge: "{ceiling}",
            badgeLabel: "de plafond de versements",
            inApp:
              "Ce que vous pouvez encore y verser, et la date de vos cinq ans. Le plafond compte ce que vous avez mis, pas ce que ça vaut aujourd’hui.",
            tax: "Passé cinq ans, plus d’impôt sur le revenu sur les gains. Il ne reste que les prélèvements sociaux, {rate}.",
            paidIn: "Versé",
            of: "sur {ceiling}",
            left: "Encore {amount} avant le plafond",
            clock: "Cinq ans",
            opened: "Ouvert le {date}",
          },
          av: {
            name: "Assurance vie",
            full: "Fonds euros et unités de compte",
            badge: "8 ans",
            badgeLabel: "avant l’avantage fiscal",
            inApp:
              "Les supports cotés suivent leur cours tout seuls. Pour le fonds euros, vous notez sa valeur de temps en temps. Le Plan estime ce qu’il restera après l’impôt.",
            tax: "Après huit ans, {allowance} de gains par an sans impôt sur le revenu ({couple} à deux), puis {rate}. Les prélèvements sociaux restent à {social}.",
            progress: "{count}e année sur huit",
            allowance:
              "de gains par an sans impôt sur le revenu, passé huit ans",
            couple: "{amount} à deux",
          },
          cto: {
            name: "CTO",
            full: "Compte-titres ordinaire",
            badge: "Toutes devises",
            badgeLabel: "cours en euros",
            inApp:
              "Des actions et des fonds du monde entier. Les cours arrivent en euros, quelle que soit leur devise, et se mettent à jour tout seuls.",
            tax: "Ni plafond, ni durée à attendre. En échange, {rate} de prélèvement forfaitaire sur les gains et les dividendes.",
            quotes: [
              "Une action américaine",
              "Une action britannique",
              "Une action suisse",
            ],
          },
          per: {
            name: "PER",
            full: "Plan d’épargne retraite",
            badge: "Déductible",
            badgeLabel: "du revenu imposable",
            inApp:
              "Ce que vous y avez mis, et ce que ça vaut aujourd’hui. Le Plan estime ce qu’il restera après l’impôt.",
            tax: "Les versements se déduisent du revenu imposable, dans le plafond indiqué sur votre avis d’impôt. L’argent reste bloqué jusqu’à la retraite, sauf exceptions comme l’achat de la résidence principale.",
            paid: "Versé en {year}",
            total: "sur l’année",
          },
          crypto: {
            name: "Crypto",
            full: "Bitcoin",
            badge: "BTC",
            badgeLabel: "noté en bitcoins",
            inApp:
              "Vous notez vos bitcoins une fois, et leur valeur en euros suit le cours.",
            tax: "{rate} sur les plus-values, et rien l’année où vos ventes ne dépassent pas {exemption} au total.",
            flip: "Retournez la pièce",
            price: "1 BTC = {price}",
          },
          livret: {
            name: "Livret A",
            full: "Et les autres livrets",
            badge: "{rate}",
            badgeLabel: "par an, sans impôt",
            inApp:
              "Le solde, le taux et le plafond de chacun de vos livrets, et les intérêts à attendre cette année.",
            tax: "Aucun impôt sur un Livret A, un LDDS ou un LEP. Les versements s’arrêtent au plafond : {ceiling} pour un Livret A.",
            balance: "Solde",
            interest: "{amount} d’intérêts par an",
          },
        },
      },
    },
    property: {
      heading: "La part qui est à vous",
      hint: "Chaque mensualité vous en donne un peu plus. Avancez dans les années du prêt pour voir jusqu’où.",
      yours: "À vous",
      owed: "Reste dû",
      year: "En {year}",
    },
    questions: {
      heading: "Demandez à votre façon",
      hint: "Trois questions, et ce que l’IA répond avec les chiffres d’une personne inventée. À vous d’en choisir une.",
      third: "Il me reste combien ?",
      thirdAnswer:
        "Il vous reste {left} jusqu’au {date}, soit {perDay} par jour.",
    },
    together: {
      heading: "Moitié-moitié, ou pas",
      hint: "Vous ne gagnez pas la même chose ? Faites glisser, et chacun voit sa part des dépenses communes.",
      spent: "Dépenses communes ce mois-ci",
    },
  },

  nav: {
    app: "L’application",
    appPages: "L’application, page par page",
    menu: "Menu",
    close: "Fermer",
    site: "Le site",
    clear: "En clair",
    download: "Télécharger",
    nouveautes: "Nouveautés",
    blog: "Le blog",
    entraide: "Entraide",
    about: "À propos",
    questions: "Vos questions",
    tour: "Continuer la visite",
    families: {
      month: {
        title: "Mois",
        say: "Où vous en êtes, et comment le mois va finir.",
      },
      wealth: {
        title: "Patrimoine",
        say: "Tout ce que vous avez construit, au même endroit.",
      },
      ahead: {
        title: "Demain",
        say: "Ce qui revient, et où vont vos comptes.",
      },
      everywhere: {
        title: "Partout",
        say: "Ce qui sert sur les trois pages.",
      },
    },
  },

  footer: {
    copyright: "© 2026 Pluclair",
    madeBy: "Fait à Paris par Charles Collignon",
    disclaimer:
      "Aucun conseil en investissement, aucune pub. Pluclair ne touche jamais à votre argent.",
  },

  cta: {
    getStarted: "Commencer",
    signIn: "Se connecter",
    goToDashboard: "Voir où vous en êtes",
    openShort: "Ouvrir",
    tryDemo: "Essayer la démo",
  },
};
