import type { Messages } from "./en";
import { removalFr } from "./removal.fr";
import { planPhoneFr } from "./plan-phone.fr";
import { mixFr } from "./mix.fr";
import { planWebFr } from "./plan-web.fr";
import { futurePlanFr } from "./future-plan.fr";
import { trajectoryFr } from "./trajectory.fr";
import { accountsFr } from "./accounts.fr";
import { placementsWebFr } from "./placements-web.fr";
import { placementsPhoneFr } from "./placements-phone.fr";
import { moreScreensFr } from "./more-screens.fr";
import { formPickersFr } from "./form-pickers.fr";
import { reviewScreensFr } from "./review-screens.fr";
import { planScreenFr } from "./plan-screen.fr";
import { homeScreenFr } from "./home-screen.fr";
import { actionsFr } from "./actions.fr";
import { propertyFr } from "./property.fr";
import { spaceFr } from "./space.fr";
import { askFr } from "./ask.fr";
import { rulesFr } from "./rules.fr";
import { paletteFr } from "./palette.fr";
import { monthShareFr } from "./month-share.fr";
import { eventsFr } from "./events.fr";
import { demoFr } from "./demo.fr";
import { listenerFr } from "./listener.fr";

/**
 * What the app says, in French.
 *
 * Annotated `Messages` rather than inferred, which is what makes a missing
 * key a compile error. Keep the groups in the same order as `./en` so the two
 * can be read side by side; that is the only way a reviewer can tell whether
 * a sentence still means what it meant.
 *
 * French typography is observed: a no-break space before `?` and `:`,
 * written as `\u00A0` rather than pasted in as the character itself so it
 * survives an editor that trims whitespace or normalises Unicode — and no
 * capital letter on a language name: "en français", not "en Français". The
 * endonyms in `LOCALE_LABELS` are the exception, because a picker names a
 * language the way that language names itself.
 *
 * The domain vocabulary in `CONTEXT.md` was chosen word by word in English —
 * "review inbox" over "queue", "kept" over "saved". The French terms below
 * deserve the same care, and where a screen's noun is still unsettled it is
 * better to leave the group untranslated and fall back to English than to
 * ship a word the glossary would refuse.
 */
export const fr: Messages = {
  nouveautes: {
    title: "Nouveautés",
    all: "Tout",
    kindNew: "Nouveau",
    kindBetter: "Amélioré",
    kindFixed: "Corrigé",
    fresh: "Nouveau pour vous",
    soon: "Bientôt",
    more: "Plus",
    less: "Moins",
    onSite: "Voir sur le site",
    back: "Retour",
    whatsNewTitle: "Quoi de neuf",
    whatsNewIntro: "Depuis votre dernière version :",
    whatsNewAll: "Tout voir",
    whatsNewClose: "Fermer",
    updateTitle: "Une nouvelle version est disponible",
    updateBody: "La version {version} de Pluclair est prête à télécharger.",
    updateLater: "Plus tard",
    reactLove: "J’adore",
    reactUseful: "Utile",
    reactFinally: "Enfin !",
    reactWant: "J’attends ça",
    reactFailed: "Pas enregistré. Réessayez.",
  },

  nav: {
    yearReview: "Votre année",
    bearing: "Le point",
    ledger: "Journal",
    charges: "Récurrents",
    plan: "Plan",
    wallets: "Placements",
    property: "Immobilier",
    profile: "Profil",
    ledgerList: "Liste",
    ledgerCalendar: "Calendrier",
    ledgerByCategory: "Par catégorie",
    walletsPositions: "Comptes",
    walletsAnalysis: "Analyse",
    walletsLookThrough: "Composition",

    waiting: "{count} en attente",
    main: "Navigation principale",
    command: "Noter « 23,45 courses », chercher, ou aller à…",
    shortcuts: "G puis une lettre mène à une rubrique.",
    nouveautes: "Nouveautés",
    nouveautesUnseen: "{count} à découvrir",
    entraide: "Entraide",
  },

  pages: {
    categories: "Catégories",
    import: "Importer",
    bank: "Banque",
  },

  profile: {
    noName: "Pas encore de nom",
    notSet: "Non renseigné",
    accountSection: "Compte",
    name: "Nom",
    displayName: "Nom affiché",
    namePlaceholder: "Votre nom",
    saving: "Enregistrement…",
    save: "Enregistrer",
    email: "E-mail",
    signedInWith: "Connecté avec",
    moneySection: "Argent",
    moneyFooter: "La devise change le symbole, pas les montants.",
    categories: "Catégories",
    currency: "Devise",
    securitySection: "Sécurité",
    securityFooterWeb:
      "Connexion sans mot de passe, liée à ce site et stockée sur votre appareil.",
    appUnlock: "Déverrouillage",
    unlockWithBiometrics: "Déverrouiller par biométrie",
    passkeys: "Clés d'accès",
    notificationsSection: "Notifications",
    notificationsFooterWeb:
      "Le premier interrupteur ne concerne que ce navigateur. Les autres valent pour tous vos appareils.",
    notificationsFooterMobile:
      "Le premier interrupteur ne concerne que ce téléphone. Les autres valent pour tous vos appareils.",
    onThisPhone: "Sur ce téléphone",
    helpSection: "Aide",
    feedback: "Envoyer un retour",
    feedbackHint: "Un bug, une idée\u00A0: un e-mail suffit.",
    feedbackSubject: "Retour sur Pluclair",
    feedbackBody:
      "Ce qui s'est passé, ou ce qui vous manque\u00A0:\n\n\n\n— {about}",
    feedbackNoMail:
      "Aucune application d'e-mail sur cet appareil\u00A0: écrivez à {email}.",
    dataSection: "Données",
    audience: "Mesure d'audience",
    audienceHint:
      "Les jours où vous ouvrez Pluclair, et sur le web les pages vues, sans jamais vous nommer. Aucun montant, aucun commerce.",
    deleteAllData: "Supprimer toutes les données",
    deleteConfirmLabel: "Tapez DELETE pour confirmer",
    deleteConfirmPlaceholder: "Tapez DELETE",
    deleting: "Suppression…",
    deleteAllMyData: "Supprimer toutes mes données",
    deleteAccount: "Supprimer le compte",
    deleteMyAccount: "Supprimer mon compte",
    saved: "Enregistré",
    notificationsOff: "Notifications désactivées",
    onThisBrowser: "Sur ce navigateur",
    pushChecking: "Vérification…",
    pushNotConfigured: "Pas encore disponible ici",
    pushUnavailable: "Indisponible ici",
    pushUnsupported: "Ce navigateur ne peut pas recevoir de notifications.",
    pushInstallFirst:
      "Sur iPhone et iPad, ajoutez d'abord Pluclair à l'écran d'accueil\u00A0: Safari n'autorise les notifications que pour les apps installées.",
    pushBlocked:
      "Les notifications sont bloquées pour ce site dans les réglages du navigateur.",
    pushNotAllowed: "Les notifications n'ont pas été autorisées.",
    pushRefused: "Ce navigateur a refusé l'abonnement aux notifications.",
    notificationsOn: "Notifications activées",
    remindersOnly:
      "Rappels activés. Cette version ne peut pas recevoir les alertes de votre banque.",
    dataDeleted: "Données supprimées",
    deleteAccountUnavailable:
      "La suppression du compte n'est pas encore possible depuis le téléphone. Supprimez vos données ci-dessus, puis écrivez-nous.",
    biometricsUnavailable: "Pas sur cet appareil",
    biometricsGrace: "Demandé après {minutes} minutes d'absence",
    biometricsNeedsSetup: "À configurer dans les réglages du téléphone",
    wipeBlurb:
      "Vos opérations, ponctuelles et récurrentes, vos placements et vos catégories. Votre compte reste.",
    closeBlurb: "Définitif. Tout ce qui précède part avec.",
    deleteNeedsServiceKey:
      "La suppression du compte exige SUPABASE_SERVICE_ROLE_KEY sur le serveur (en local\u00A0: .env.local, en production\u00A0: les variables d'environnement Vercel).",
  },

  biometric: {
    unlockTitle: "Déverrouiller",
    unlockBody: "Utilisez Face ID ou votre empreinte pour ouvrir Pluclair.",
    unlockPrompt: "Déverrouiller Pluclair",
    enablePrompt: "Activer le déverrouillage biométrique",
    waiting: "Un instant…",
    cancelLabel: "Annuler",
    cancelled: "Annulé.",
    failed: "Le déverrouillage biométrique a échoué.",
    couldNotUnlock: "Impossible de déverrouiller.",
    needsSetup:
      "Configurez d'abord Face ID ou une empreinte dans les réglages du téléphone.",
    couldNotEnable: "Impossible d'activer le déverrouillage biométrique.",
  },
  reminders: {
    channelName: "Rappels",
    dueTomorrowTitle: "{name} demain",
    dueTodayTitle: "{name} aujourd'hui",
    dueBody: "{amount} à prévoir.",
    monthOpenTitle: "Un nouveau mois commence",
    monthOpenBody:
      "Vos opérations récurrentes y sont déjà. Voyez ce qu'il vous restera.",
  },
  passkeys: {
    none: "Aucune clé d'accès pour l'instant.",
    unnamed: "Clé d'accès",
    added: "Ajoutée le {date}",
    working: "Un instant…",
    add: "Ajouter une clé d'accès",
    removeBody:
      "Retirer {name}\u00A0? Vous pourrez l'ajouter à nouveau plus tard.",
    failed: "La demande de clé d'accès a échoué.",
    unsupported: "Les clés d'accès ne sont pas disponibles sur cet appareil.",
    cancelled: "Demande de clé d'accès annulée.",
  },

  ledger: {
    csv: {
      date: "Date",
      category: "Catégorie",
      type: "Type",
      amount: "Montant (€)",
      note: "Note",
    },
    emptyTitle: "Aucune opération ce mois-ci",
    emptyBody:
      "Ajoutez ce qui s'est passé. Vos opérations récurrentes remplissent chaque mois d'elles-mêmes.",
    otherMonths: {
      one: "Dans les autres mois · {count}",
      other: "Dans les autres mois · {count}",
    },
    otherMonthsMore: {
      one: "+{count} autre — précisez la recherche pour le trouver",
      other: "+{count} autres — précisez la recherche pour les trouver",
    },
    searchPlaceholder: "Chercher un commerce, une catégorie, un montant…",
    searchLabel: "Chercher dans les opérations",
    filterByAccount: "Filtrer par compte",
    allAccounts: "Tous les comptes",
    filterByCategory: "Filtrer par catégorie",
    filterTransactions: "Filtrer les opérations",
    allCategories: "Toutes les catégories",
    showWhen: "Ce que la liste montre",
    showPast: "Passé",
    showUpcoming: "À venir",
    selectDone: "Terminé",
    select: "Sélectionner",
    clearAll: "Tout désélectionner",
    selectAll: "Tout sélectionner",
    exportCsv: "Exporter ces opérations en CSV",
    importCsv: "Importer un relevé CSV ou OFX",
    optionsToggle: "Filtres et actions",
    filtersOn: {
      one: "{count} filtre actif",
      other: "{count} filtres actifs",
    },
    exportShort: "Exporter",
    importShort: "Importer",
    exportNothing: "Rien à exporter pour cette vue",
    noMatchTitle: "Aucune opération correspondante",
    noMatchBody: "Essayez une autre recherche ou un autre filtre.",
    entryCount: {
      one: "{count} opération",
      other: "{count} opérations",
    },
    shownOfTotal: {
      one: "{count} opération sur {total}",
      other: "{count} opérations sur {total}",
    },
    exported: {
      one: "{count} opération exportée",
      other: "{count} opérations exportées",
    },
    in: "Entrées",
    out: "Sorties",
    clearFilters: "Effacer les filtres",
    selectRow: "Sélectionner {name}",
    editRow: "Modifier {name}",
    theNewCategory: "la nouvelle catégorie",
    deleted: {
      one: "{count} opération supprimée",
      other: "{count} opérations supprimées",
    },
    moved: {
      one: "{count} opération déplacée vers {name}",
      other: "{count} opérations déplacées vers {name}",
    },
    add: "Ajouter",
    addTransaction: "Ajouter une opération",
    importCsvShort: "Importer un CSV",
    clearSearch: "Effacer la recherche",
    allTypes: "Tous les types",
    restore: "Remettre",
    restored: "Remis dans le mois\u00A0: {name}",
    addedForToday: "Ajouté pour aujourd'hui\u00A0: {name}",
    skippedCount: {
      one: "{count} opération prévue retirée de ce mois-ci",
      other: "{count} opérations prévues retirées de ce mois-ci",
    },
    skippedBody:
      "Retirées de ce mois. Remettez-en une pour qu'elle compte à nouveau.",
    review: "Vérifier",
    fillThisMonth: "Remplir ce mois-ci",
    editHint: "Touchez pour modifier · appui long pour répéter aujourd'hui",
    needsCategory: {
      one: "{count} opération attend une catégorie",
      other: "{count} opérations attendent une catégorie",
    },
    needsCategoryAction: {
      one: "{count} opération attend une catégorie. Vérifier",
      other: "{count} opérations attendent une catégorie. Vérifier",
    },
    repeatTitle: "Répéter aujourd'hui\u00A0?",
    repeatBody: "Ajoute un autre {category} de {amount} daté d'aujourd'hui.",
    repeatConfirm: "Ajouter pour aujourd'hui",
    planned: "À venir",
    awaited: "Pas encore passé",
    toConfirm: {
      one: "{count} mouvement à confirmer sur Le point",
      other: "{count} mouvements à confirmer sur Le point",
    },
    receivedOn: "Reçu le {date}",
    paidOn: "Débité le {date}",
    recurringEntry: "Opération récurrente",
    sortNewest: "Récentes d'abord",
    sortOldest: "Anciennes d'abord",
    sortFlip: "Inverser l'ordre des dates",
  },

  statements: {
    heading: "Importer un relevé",
    inviteTitle: "Vos opérations, sans les taper",
    inviteBody:
      "Importez le fichier que donne votre banque\u00A0: Pluclair range ce qu'il connaît, et vous vérifiez le reste.",
    inviteDismiss: "Pas maintenant",
    intro:
      "Déposez le fichier que donne votre banque, tel qu'il est. Pluclair le lit, reconnaît ce qu'il connaît déjà, et ne garde que les opérations, jamais le fichier.",
    drop: "Déposez ici le fichier de votre banque",
    dropping: "Lâchez pour le lire",
    dropAnywhere: "Déposez le relevé pour l'importer",
    choose: "Choisir un fichier",
    formats:
      "CSV, Excel, OFX, QIF, CAMT, MT940, CFONB, PDF — ou une capture d'écran",
    pasteHint:
      "Ou copiez le tableau des opérations sur le site de votre banque, et collez-le ici.",
    where: "Où trouver l'export de ma banque\u00A0?",
    wherePick: "Votre banque",
    otherBank: "Une autre banque",
    openSite: "Ouvrir le site de {bank}",
    reading: "Lecture du fichier…",
    lines: { one: "{count} opération", other: "{count} opérations" },
    period: "du {from} au {to}",
    onDay: "le {day}",
    statementOf: "Relevé {bank}",
    statement: "Relevé",
    accountKnown: "Déjà connu",
    accountPick: "C'est quel compte\u00A0?",
    accountNew: "Un nouveau compte",
    accountName: "Son nom",
    accountMine: "Mon compte",
    signQuestion: "Ces montants sont",
    signOut: "Des dépenses",
    signIn: "Des rentrées",
    known: { one: "{count} déjà là", other: "{count} déjà là" },
    matched: {
      one: "{count} reliée à ce que vous aviez saisi",
      other: "{count} reliées à ce que vous aviez saisi",
    },
    filed: {
      one: "{count} rangée toute seule",
      other: "{count} rangées toutes seules",
    },
    waiting: { one: "{count} à vérifier", other: "{count} à vérifier" },
    likelyTyped: {
      one: "{count} sans doute déjà saisie, à confirmer",
      other: "{count} sans doute déjà saisies, à confirmer",
    },
    left: {
      one: "{count} laissée de côté, un virement entre vos comptes",
      other: "{count} laissées de côté, des virements entre vos comptes",
    },
    savingsKept:
      "Un compte d'épargne donne son solde\u00A0: ses opérations restent hors du Journal.",
    ignoredKept: "Pas suivi\u00A0: rien n'en entre.",
    import: "Importer",
    importing: "Import…",
    added: {
      one: "{count} opération importée",
      other: "{count} opérations importées",
    },
    addedWaiting: {
      one: "{count} attend dans «\u00A0À vérifier\u00A0»",
      other: "{count} attendent dans «\u00A0À vérifier\u00A0»",
    },
    nothingNew: "Rien de nouveau\u00A0: ce relevé était déjà là.",
    review: "Les vérifier",
    undo: "Annuler cet import",
    undone: "Import annulé.",
    undoTooLate: "Un import s'annule pendant 30\u00A0jours.",
    another: "Importer un autre fichier",
    nextFile: {
      one: "Fichier suivant ({count} restant)",
      other: "Fichier suivant ({count} restants)",
    },
    history: "Vos imports",
    undoneTag: "Annulé",
    tooBig: "Ce fichier est trop lourd pour un relevé (plus de 10\u00A0Mo).",
    empty: "Ce fichier est vide.",
    unreadable:
      "Pluclair ne sait pas lire ce fichier. Est-ce bien l'export que donne votre banque\u00A0?",
    xls: "Cet ancien format Excel ne se lit pas encore. Choisissez CSV, ou l'Excel récent (.xlsx).",
    pdfReading: "Lecture du PDF…",
    pdfUnread: "Pluclair n'a pas reconnu les opérations de ce PDF.",
    scanned: "C'est une image\u00A0: Pluclair n'en tire pas le texte tout seul.",
    locked:
      "Ce PDF est protégé par un mot de passe. Ouvrez-le et enregistrez-en une copie sans mot de passe (Imprimer, puis «\u00A0Enregistrer en PDF\u00A0»), ou prenez plutôt l'export CSV de votre banque.",
    tooBigToSend:
      "Ce fichier dépasse 3\u00A0Mo\u00A0: prenez une période plus courte, ou une capture plus légère.",
    imageKind: "Cette image ne peut pas être lue\u00A0: envoyez-la en PNG ou en JPEG.",
    scanTitle: "La faire lire par votre IA\u00A0?",
    scanBody:
      "Votre compte IA peut lire ce relevé avec Mistral, sur ses serveurs en Europe\u00A0: le fichier lui est envoyé une fois, pour cette lecture seulement, et Pluclair ne le garde pas. Chaque ligne lue vous attendra dans «\u00A0À vérifier\u00A0».",
    scanCost: "Quelques centimes, payés par votre compte OpenRouter.",
    scanGo: "Faire lire par Mistral",
    scanning: "Mistral lit votre relevé…",
    scanningHint: "Jusqu'à une minute pour un long relevé.",
    scanNoAccountBody:
      "Pour lire une image, Pluclair passe par votre propre compte IA, qui n'est pas encore connecté.",
    scanNoAccount: "Connectez d'abord votre compte IA pour faire lire une image.",
    scanBusy: "Le service d'IA est occupé\u00A0: réessayez dans un instant.",
    scanRefused:
      "Votre compte IA a refusé la demande\u00A0: vérifiez sa connexion dans Profil.",
    scanNoCredit: "Votre compte OpenRouter n'a plus de crédit.",
    scanFailed:
      "La lecture n'a pas abouti. Réessayez, ou prenez l'export de votre banque.",
    readByAi:
      "Lu par Mistral\u00A0: chaque ligne vous attendra dans «\u00A0À vérifier\u00A0».",
    checkOk: "Les soldes du relevé confirment la lecture.",
    checkOff:
      "Les soldes du relevé ne tombent pas juste (écart de {gap})\u00A0: une page manque peut-être. Regardez les opérations avant d'importer.",
    showLines: "Voir les opérations lues",
    hideLines: "Masquer les opérations",
    moreLines: { one: "… et {count} autre", other: "… et {count} autres" },
    mailTitle: "Vos relevés par e-mail, tout seuls",
    mailBody:
      "Une adresse rien qu'à vous\u00A0: faites-y suivre les e-mails de votre banque — relevés en pièce jointe et alertes de paiement. Pluclair lit chacun, garde les opérations et jette l'e-mail.",
    mailStart: "Créer mon adresse",
    mailStarting: "Création…",
    mailAddress: "Votre adresse",
    mailCopy: "Copier",
    mailCopied: "Copiée",
    mailShare: "Partager",
    mailHow: "Pour y faire suivre les e-mails de votre banque",
    mailOther: "Autre",
    mailGmail1:
      "Dans Gmail sur ordinateur\u00A0: roue dentée → «\u00A0Voir tous les paramètres\u00A0» → «\u00A0Transfert et POP/IMAP\u00A0» → «\u00A0Ajouter une adresse de transfert\u00A0», et collez votre adresse.",
    mailGmail2:
      "Gmail envoie un code de confirmation à cette adresse\u00A0: il s'affiche ici dès qu'il arrive, avec un bouton pour confirmer.",
    mailGmail3:
      "Puis «\u00A0Filtres et adresses bloquées\u00A0» → «\u00A0Créer un filtre\u00A0»\u00A0: dans «\u00A0De\u00A0», l'adresse de votre banque (par exemple @boursobank.com), puis «\u00A0Transférer à\u00A0» votre adresse Pluclair. Seuls ces e-mails partent.",
    mailOutlook1:
      "Sur outlook.com\u00A0: roue dentée → «\u00A0Courrier\u00A0» → «\u00A0Règles\u00A0» → «\u00A0Ajouter une nouvelle règle\u00A0».",
    mailOutlook2:
      "Condition «\u00A0De\u00A0»\u00A0: l'adresse de votre banque. Action «\u00A0Transférer à\u00A0»\u00A0: votre adresse Pluclair.",
    mailOutlook3: "Enregistrez\u00A0: les prochains e-mails de votre banque arrivent ici.",
    mailOther1:
      "Dans votre messagerie, créez une règle qui transfère les e-mails de votre banque à votre adresse Pluclair.",
    mailOther2:
      "Ou transférez à la main un e-mail qui contient un relevé\u00A0: il s'importe de même.",
    mailAlertsTip:
      "Activez aussi les alertes opération dans l'espace client de votre banque\u00A0: chaque paiement arrive alors le jour même, et le relevé du mois le confirme sans rien ajouter deux fois.",
    mailCodeTitle: "Gmail demande une confirmation",
    mailCodeBody:
      "Touchez «\u00A0Confirmer chez Google\u00A0», ou recopiez ce code dans les paramètres de Gmail.",
    mailCodeConfirm: "Confirmer chez Google",
    mailListening: "Pluclair attend le premier e-mail…",
    mailLast: "Dernier e-mail reçu le {day}",
    mailLines: {
      one: "{count} opération apportée",
      other: "{count} opérations apportées",
    },
    mailIgnored: {
      one: "{count} e-mail non compris, laissé de côté",
      other: "{count} e-mails non compris, laissés de côté",
    },
    mailRenew: "Changer d'adresse",
    mailRenewSure: "Confirmer\u00A0: l'ancienne ne marchera plus",
    mailStop: "Arrêter",
    mailStopped: "Les e-mails ne sont plus lus.",
    mailRestart: "Reprendre",
    mailUnavailable: "La réception des e-mails n'est pas encore ouverte.",
    mailWaitingTitle: "Arrivés par e-mail",
    mailAlerts: {
      one: "{count} alerte de {bank}",
      other: "{count} alertes de {bank}",
    },
    mailYourBank: "votre banque",
    mailAlertsOf: "Alertes {bank}",
    mailArrived: "Arrivé le {day}",
    mailPick: "Choisir le compte",
    mailDismiss: "Écarter",
    columns: "Quelle colonne est quoi\u00A0? Pluclair n'a pas su le dire seul.",
    skipped: {
      one: "{count} ligne illisible est laissée de côté.",
      other: "{count} lignes illisibles sont laissées de côté.",
    },
    mapHeader: "La première ligne nomme les colonnes",
    mapDate: "Date",
    mapLabel: "Libellé",
    mapAmount: "Montant",
    mapSplit: "Débit et crédit séparés",
    mapDebit: "Débit",
    mapCredit: "Crédit",
    mapColumn: "Colonne {n}",
    mapApply: "Lire ainsi",
  },

  plan: {
    capRemoved: "Budget supprimé",
  },

  recurring: {
    on: "Actif",
    off: "Inactif",
    addTitle: "Nouvelle opération récurrente",
    editTitle: "Modifier l'opération récurrente",
    addTitleMobile: "Nouvelle opération récurrente",
    editTitleMobile: "Modifier l'opération récurrente",
    close: "Fermer",
    category: "Catégorie",
    description: "Libellé",
    descriptionPlaceholder: "ex. Netflix, salle de sport, achat d'ETF mensuel",
    schedule: "Échéance",
    monthly: "Mensuel",
    weekly: "Hebdomadaire",
    yearly: "Annuel",
    dayOfMonth: "Jour du mois",
    dayOfWeek: "Jour de la semaine",
    startsOn: "Commence le",
    endsOn: "Se termine le",
    noStartDate: "Pas de date de début",
    noEndDate: "Pas de date de fin",
    amount: "Montant",
    annualAmount: "Montant annuel",
    amountType: "Type de montant",
    fixedAmount: "Montant fixe en EUR",
    sharesTimesPrice: "Parts × cours",
    followsPurchasesNote:
      "Gardé par Pluclair\u00A0: chaque mois, ce que vont coûter les DCA cochés « Payé par le virement au courtier », 5\u00A0% de plus sur ceux achetés en parts, arrondi aux 50\u00A0€ supérieurs. Cochez ou décochez-les dans Récurrents.",
    followsPurchasesNow: "Aujourd'hui\u00A0: {amount}",
    shareCount: "Nombre de parts",
    wholeSharesOnly: "Saisissez un nombre entier de parts",
    estimatedAmount: "Montant estimé",
    fetchingPrice: "Récupération du cours…",
    perSharePrice: "@ {price} / part",
    convertedFrom: "({amount} converti)",
    descriptionOptional: "Libellé (facultatif)",
    monthOfYear: "Mois",
    advance: "Avec un acompte",
    advanceHint:
      "Tapez le salaire entier au-dessus\u00A0: l'acompte est enregistré à son jour, le reste le jour de paie, chacun comme une opération récurrente.",
    advanceDay: "Jour de l'acompte",
    advanceAmount: "Montant de l'acompte",
    advanceWord: "Acompte",
    amountVaries: "Le montant varie",
    amountVariesHint:
      "Pluclair le reconnaît dès la moitié du montant prévu\u00A0: un salaire selon les heures, une allocation, une facture d'énergie. Le montant sert d'estimation.",
    rhythm: "Rythme",
    rhythmEvery: {
      "1": "Tous les mois",
      "2": "Tous les 2 mois",
      "3": "Tous les trimestres",
      "6": "Tous les 6 mois",
      some: "Certains mois",
    },
    firstMonth: "À partir de",
    whichMonths: "Les mois où il tombe",
    monthsSpreadNote:
      "Compté comme une part mensuelle dans votre budget, étalé sur l'année. Le paiement complet est enregistré les mois où il tombe.",
    activePeriod: "Période d'activité (facultative)",
    activePeriodNote:
      "Laissez les deux vides pour que ça tourne jusqu'à ce que vous l'arrêtiez. Renseignez les deux pour un échéancier fixe\u00A0: une taxe foncière étalée sur plusieurs mois, par exemple.",
    saving: "Enregistrement…",
    save: "Enregistrer",
    delete: "Supprimer",
    deleteItem: "Supprimer l'opération récurrente",
    deleteExplanation:
      "Supprimer cette opération récurrente\u00A0? Ce qu'elle a écrit pour les jours passés reste dans votre journal\u00A0; ce qu'elle avait écrit à l'avance disparaît avec elle.",
    deleting: "Suppression…",
    confirmDelete: "Confirmer la suppression",
    savedHint: "Opération récurrente enregistrée",
    updatedHint: "Opération récurrente mise à jour",
    deletedHint: "Opération récurrente supprimée",
    applyTo: "Appliquer ce changement à",
    scopeUpcoming: "À venir seulement",
    scopeUpcomingHint: "Ce qui est déjà enregistré ({dates}) reste tel quel.",
    scopeThisMonth: "Ce mois-ci aussi",
    scopeThisMonthHint: "Met aussi à jour {dates}.",
    pastMonthsNote: "Les mois passés ne changent jamais.",
    startFrom: "Début",
    startNow: "À partir de maintenant",
    startNowHint: "Sa première ligne est la prochaine date à venir.",
    startThisMonth: "Inclure ce mois-ci",
    startThisMonthHint: {
      one: "Enregistre aussi {dates}, déjà passé.",
      other: "Enregistre aussi {dates}, déjà passés.",
    },
    brokerDcaNote:
      "Les achats chez le courtier sont suivis pour information mais ne réduisent pas votre budget restant.",
    bitstackNote:
      "Achat hebdomadaire à montant fixe en EUR sur Bitstack. La valeur de marché dans Placements utilise votre total BTC × le cours BTC/EUR en direct.",
    sharesNote:
      "Choisissez votre ETF et le nombre de parts. Cherchez par nom ou par ISIN (ex. LU1681043599). L'application récupère le cours en direct et calcule le montant en euros à l'enregistrement, puis à chaque fois que l'opération récurrente est écrite dans un mois.",
    yearlyNote:
      "Compté comme une part mensuelle dans votre budget (annuel ÷ 12). Le paiement complet est enregistré une fois, le mois dû.",
    trackedFund: "ETF ou fonds suivi",
    trackedFundNote:
      "Un versement fixe en euros\u00A0: indiquez l'ETF qu'il achète. Dans Placements, saisissez le nombre total de parts que vous détenez pour une valeur de marché en direct.",
    bitcoinTitle: "Achat récurrent de bitcoin",
    bitcoinNote:
      "Chaque achat convertit votre montant en euros en BTC. Saisissez votre solde BTC total dans Placements pour une valeur en direct.",
  },

  instrument: {
    label: "ETF ou fonds",
    resultsLabel: "Instruments correspondants",
    searching: "Recherche…",
    isinKeepTyping: "Un ISIN fait 12 caractères — continuez…",
    noResults:
      "Aucun instrument trouvé. Essayez un nom ou un ISIN de 12 caractères.",
  },

  recurringProposals: {
    lead: {
      one: "{count} opération de votre relevé a l'air de se répéter.",
      other: "{count} opérations de votre relevé ont l'air de se répéter.",
    },
    everyWeek: "chaque semaine",
    everyMonth: "chaque mois",
    everyYear: "chaque année",
    everyTwoMonths: "tous les 2 mois",
    everyQuarter: "chaque trimestre",
    everySixMonths: "tous les 6 mois",
    monthsExcept: "chaque mois sauf {months}",
    inMonths: "en {months}",
    inTimes: "paiement en {count} fois",
    inSeveralTimes: "paiement en plusieurs fois",
    howManyTimes: "En combien de fois\u00A0?",
    paidSoFar: { one: "{count} prélèvement déjà passé", other: "{count} prélèvements déjà passés" },
    times: "{count} fois",
    severalTimesName: "Paiement en plusieurs fois",
    seenTimes: { one: "vue {count} fois", other: "vue {count} fois" },
    accept: "Ajouter",
    refuse: "Pas celle-ci",
    added: "Ajoutée",
  },

  transaction: {
    editTitle: "Modifier l'opération",
    close: "Fermer",
    category: "Catégorie",
    amount: "Montant",
    date: "Date",
    note: "Note (facultatif)",
    notePlaceholder: "Libellé",
    selectCategory: "Choisir une catégorie",
    saving: "Enregistrement…",
    saved: "Opération enregistrée",
    duplicating: "Duplication…",
    duplicateToToday: "Dupliquer à aujourd'hui",
    split: "Partager en plusieurs",
    splitTitle: "Partager ce paiement",
    splitHint:
      "Un ticket, plusieurs catégories : chaque part devient une opération, et les parts restent un seul paiement.",
    splitPart: "Part {index}",
    splitRemainder: "Reste à placer : {amount}",
    splitOver: "{amount} de trop",
    splitAddPart: "Ajouter une part",
    splitRemovePart: "Retirer cette part",
    splitSave: "Partager",
    splitSaving: "Partage…",
    splitDone: "Paiement partagé",
    splitTwoParts: "Deux parts au moins",
    splitTooMany: "Dix parts au plus",
    splitMustSum: "Les parts doivent faire le montant du paiement",
    splitMark: "Part d'un paiement partagé",
    unsplit: "Réunir les parts",
    unsplitDone: "Paiement réuni",
    receipt: "Justificatif",
    receiptAttach: "Joindre un justificatif",
    receiptAttaching: "Envoi…",
    receiptAttached: "Justificatif joint",
    receiptView: "Ouvrir",
    receiptRemove: "Retirer",
    receiptRemoved: "Justificatif retiré",
    receiptMark: "Avec un justificatif",
    receiptKind: "Une photo (JPEG, PNG, WebP) ou un PDF",
    receiptTooBig: "10 Mo au plus",
    receiptRead: "Lire le ticket",
    receiptReading: "Lecture…",
    receiptReadHint:
      "Votre compte IA y relève le commerce, le jour et le total. Vous les appliquez, ou pas.",
    receiptReadResult: "{merchant} · {date} · {amount}",
    receiptReadNothing: "Rien de lisible dessus",
    receiptReadFailed: "Le ticket n'a pas pu être lu",
    receiptNoAccount:
      "Lire un ticket demande votre compte IA, connecté depuis votre profil",
    receiptApply: "Appliquer à cette opération",
    receiptApplied: "Opération mise à jour d'après le ticket",
    duplicated: "Dupliquée à aujourd'hui",
    deleteTransaction: "Supprimer l'opération",
    deleting: "Suppression…",
    confirmDelete: "Oui, supprimer",
    deleted: "Opération supprimée",
    moveBack: "Le remettre au {date}",
    countsForReceived: "Compte pour {month} — reçu le {date}.",
    countsForPaid: "Compte pour {month} — débité le {date}.",
    deleteExplanation: "Supprimer définitivement cette opération\u00A0?",
    deleteChargeExplanation:
      "Supprimer cette ligne\u00A0? Elle vient d'une opération récurrente et ne sera pas rajoutée ce mois-ci. L'opération récurrente continue les mois suivants.",
    cancel: "Annuler",
  },

  charges: {
    blurb: "Ce que vous savez déjà devoir payer, chaque mois.",
    tileLeft: "Reste",
    leftEachMonth: "Reste chaque mois",
    keptShare: "Vous gardez {percent} de vos revenus",
    ofIncomeBefore: "sur",
    ofIncomeAfter: "de revenus",
    perMonth: "Par mois",
    perMonthSuffix: " / mois",
    noIncomeYet: "Aucun revenu récurrent — ajoutez-en un et ceci se remplira.",
    trackedBefore: "plus",
    trackedAfter:
      "d'achats dans vos placements, faits avec l'argent déjà envoyé au courtier — suivis, mais pas comptés.",
    nothingHereYet:
      "Rien ici pour l'instant\u00A0: « Ajouter une opération récurrente » en crée une.",
    editNamed: "Modifier {name}",
    addTo: "Ajouter dans {group}",
    addCharge: "Ajouter une opération récurrente",
    kindOfCharge: "Type d'opération récurrente",
    activate: "Activer",
    deactivate: "Désactiver",
    toggleFor: "{action} {name}",
    fixedToBitcoin: "Montant fixe en EUR → Bitcoin",
    emptyTitle: "Aucune opération récurrente pour l'instant",
    emptyBody:
      "Loyer, abonnements, un virement mensuel vers l'épargne — tout ce que vous savez déjà à venir.",
    emptyTitleMobile: "Qu'est-ce qui revient chaque mois\u00A0?",
    emptyBodyMobile: "Loyer, salaire, abonnements, un achat d'ETF mensuel.",
    remindTitle: "Être prévenu avant les grosses dépenses\u00A0?",
    remindBody:
      "La veille d'une grosse opération ou d'une annuelle, le jour du bilan, et un récap le lundi. Rien la nuit, et chaque type se coupe dans le profil.",
    remindYes: "Me rappeler",
    remindNo: "Non merci",
    remindNeedsPermission: "Les rappels demandent l'autorisation de notifier",
    remindOn: "Notifications activées",
  },

  add: {
    title: "Ajouter",
    open: "Ajouter une opération",
  },

  entry: {
    kinds: "Type d'argent",
    kind: {
      expense: "Dépense",
      income: "Revenu",
      savings: "Épargne",
      investment: "Placement",
    },
    category: "Catégorie",
    choose: "Choisir",
    shop: "Commerce",
    label: "Libellé",
    optional: "Facultatif",
    when: "Quand",
    labelPlaceholder: {
      income: "Salaire, prime, remboursement…",
      savings: "Virement Livret A…",
      investment: "DCA ETF Monde…",
    },
    whereFrom: {
      expense: "Où est parti l'argent\u00A0?",
      income: "D'où vient l'argent\u00A0?",
      savings: "Où va l'argent\u00A0?",
      investment: "Où va l'argent\u00A0?",
    },
    noCategory: "Pas encore de catégorie de ce type.",
    manage: "Gérer",
    knownShopHint: "Un commerce déjà utilisé remplit sa catégorie.",
    newShop: "Nouveau. Pluclair retiendra sa catégorie la prochaine fois.",
    lastTime: "{category} · la dernière fois",
    once: "Une fois",
    repeats: "Régulièrement",
    dayBefore: "Avant-hier",
    rhythm: {
      monthly: "Chaque mois",
      weekly: "Chaque semaine",
      quarterly: "Chaque trimestre",
      yearly: "Chaque année",
    },
    dayOfMonth: "Le jour du mois",
    whichDay: "Quel jour\u00A0?",
    whichMonth: "Quel mois\u00A0?",
    startsMonth: "À partir de",
    moreOptions: "Plus d'options",
    fewerOptions: "Moins d'options",
    gap: {
      name: "Donnez-lui un nom",
      amount: "Saisissez un montant",
      category: "Choisissez une catégorie",
    },
    noChange: "Rien n'a changé",
    saved: "Enregistrée",
    saveAnother: "Enregistrer et en ajouter une autre",
    savedCount: { one: "{count} enregistrée", other: "{count} enregistrées" },
    amountLabel: "Montant\u00A0: {amount}",
    amountEmpty: "Montant\u00A0: pas encore saisi",
    decimal: "Séparateur décimal",
  },

  planned: {
    body: "Prévu le {date}, et enregistré le jour même.",
    awaitedBody: "Prévu le {date}, pas encore passé à la banque.",
    why: "Pourquoi\u00A0: {reason}.",
    recordNow: "L'enregistrer maintenant",
    recordNowHint: "C'est déjà arrivé — l'ajoute à la date d'aujourd'hui.",
    skip: "Passer cette date",
    editCharge: "Modifier l'opération récurrente",
    recorded: "Enregistré à la date d'aujourd'hui",
    skipped: "Passé pour le {date}",
    undo: "Annuler",
  },

  monthFill: {
    added: {
      one: "{count} opération récurrente ajoutée à ce mois",
      other: "{count} opérations récurrentes ajoutées à ce mois",
    },
  },

  quickAdd: {
    close: "Fermer",
    deleteLastDigit: "Effacer le dernier chiffre",
    date: "Date",
    notePlaceholder: "Carrefour, boulangerie…",
    saving: "Enregistrement…",
    save: "Enregistrer",
    saved: "Opération enregistrée",
    savedOffline:
      "Enregistrée sur cet appareil — elle sera synchronisée dès le retour en ligne",
    amount: "Montant",
  },

  onboarding: {
    progress: "Progression de la configuration",
    welcomeTitle: "Bienvenue sur Pluclair",
    welcomeBody:
      "Deux minutes maintenant, et Le point affichera de vrais chiffres au lieu de zéros.",
    currencyTitle: "Dans quelle devise pensez-vous\u00A0?",
    currencyBody:
      "Tous les montants de l'application sont affichés ainsi. Vous pourrez changer plus tard dans Profil.",
    incomeTitle: "Qu'est-ce qui entre\u00A0?",
    incomeBody:
      "Vos revenus mensuels sont la référence de tout le reste. Ajoutez-les une fois et ils reviennent chaque mois.",
    expensesTitle: "Qu'est-ce qui sort\u00A0?",
    expensesBody:
      "Loyer, abonnements, factures — ce que vous savez déjà devoir payer. C'est ce qui rend la projection utile.",
    incomeLabelPlaceholder: "ex. Salaire, pension",
    expenseLabelPlaceholder: "ex. Loyer, Netflix, électricité",
    monthlyAmount: "Montant mensuel",
    paymentAmount: "Montant de chaque versement",
    otherRhythm: "Pas tous les mois\u00A0?",
    dayOfMonth: "Jour du mois",
    category: "Catégorie",
    continue: "Continuer",
    back: "Retour",
    skipForNow: "Passer pour l'instant",
    saving: "Enregistrement…",
    addIncome: "Ajouter le revenu",
    incomeAdded: "Revenu ajouté",
    adding: "Ajout…",
    addThisOne: "Ajouter celle-ci",
    addedCount: {
      one: "{count} ajoutée — ajoutez-en une autre ou terminez ci-dessous.",
      other: "{count} ajoutées — ajoutez-en une autre ou terminez ci-dessous.",
    },
    reopen: "Prise en main",
    templateAdded: "Ajouté\u00A0: {name}",
  },

  categories: {
    blurb:
      "Les catégories rangent toutes vos opérations, ponctuelles ou récurrentes. Une catégorie archivée garde son historique mais n'apparaît plus à la saisie.",
    addCategory: "Ajouter une catégorie",
    newCategory: "Nouvelle catégorie",
    editCategory: "Modifier la catégorie",
    close: "Fermer",
    back: "Retour",
    name: "Nom",
    namePlaceholder: "Courses",
    type: "Type",
    icon: "Icône",
    iconPicker: "Icône de la catégorie",
    saving: "Enregistrement…",
    saveCategory: "Enregistrer la catégorie",
    saved: "Catégorie enregistrée",
    added: "Catégorie ajoutée",
    updated: "Catégorie mise à jour",
    archived: "Archivée",
    archivedToast: "Catégorie archivée",
    restoredToast: "Catégorie restaurée",
    archiveNamed: "Archiver {name}",
    restoreNamed: "Restaurer {name}",
    editNamed: "Modifier {name}",
    deleteNamed: "Supprimer {name}",
    confirmDelete: "Supprimer",
    deleted: "Catégorie supprimée",
    deleteWarning:
      "Si des opérations l'utilisent, ponctuelles ou récurrentes, archivez-la plutôt.",
    emptyTitle: "Ajoutez votre première catégorie",
    emptyBody: "Revenus, dépenses, épargne, investissements.",
    countsTowardBudget: "Compte dans le budget mensuel",
    countsHintIncome:
      "Décochez pour de l'argent qui revient plutôt qui entre — un ami qui règle sa part, un remboursement. Il est retiré des dépenses du mois au lieu d'être compté comme un revenu.",
    countsHintSavings:
      "Décochez pour de l'argent qui ressort de l'épargne — un virement vers votre compte courant. Il est retiré de ce que vous avez mis de côté, et sort de la réserve derrière l'autonomie.",
    countsHintInvestment:
      "Décochez pour un achat de placement suivi hors budget (par exemple des achats financés par un virement chez le courtier).",
    countsHintExpense:
      "Décochez pour un virement que vous ne voulez pas voir dans le bilan du mois.",
    excludedFromTotals: "Hors des totaux",
    notCountingInvestment: "Suivi",
    notCountingSavings: "Retrait",
    notCountingIncome: "Remboursement",
  },

  categoryFindings: {
    driftUp: {
      one: "monte depuis {months} mois",
      other: "monte depuis {months} mois d'affilée",
    },
    driftDown: {
      one: "baisse depuis {months} mois",
      other: "baisse depuis {months} mois d'affilée",
    },
    oddMonthHigh: "{month} sort nettement au-dessus d'un mois normal ici",
    oddMonthLow: "{month} sort nettement en dessous d'un mois normal ici",
    goneQuiet: {
      one: "rien enregistré depuis {months} mois, après une série régulière",
      other: "rien enregistré depuis {months} mois, après une série régulière",
    },
    appeared: "nouveau depuis {month}, et régulier depuis",
    // Ni "cher" ni "toutes les années" : la première disait d'un salaire ou
    // d'une épargne qu'ils coûtaient, la seconde n'est pas ce qu'on dit.
    everyYear: "{month} sort au-dessus d'un mois normal ici chaque année",
    everyYearLow: "{month} sort en dessous d'un mois normal ici chaque année",
    weightPerMonth: "{amount} par mois",
    weightOnce: "{amount}",
    bandTitle: "Ce qui a bougé",
    bandEmpty: "Rien n'a assez bougé pour mériter une phrase.",
    rerank: "Faire classer par l'IA",
    reranked: "Classé par l'IA",
    rerankStale: "Les chiffres ont bougé depuis ce classement.",
  },

  categoryScreen: {
    empty: "Rien à revoir pour l'instant",
    emptyBody:
      "Dès que quelques mois auront des opérations, la série de chaque catégorie apparaîtra ici.",
    normal: "{amount} dans un mois normal",
    normalShifted: "{amount} par période de paie",
    periodShifted:
      "Ces mouvements tombent de part et d'autre d'une fin de mois\u00A0: chacun est compté dans la période à laquelle il appartient. Un mois ici peut différer du même mois dans le Journal.",
    groupExpense: "Ce qui sort",
    groupIncome: "Ce qui entre",
    groupSavings: "Épargne et placements",
    groupInvestment: "Investi",
    open: "Ouvrir {name}",
    close: "Fermer",
    behindThisMonth: "Derrière {month}",
    seeInLedger: "Tout voir dans le Journal",
    months: "{count} derniers mois",
  },

  spendStrip: {
    more: {
      one: "{count} autre",
      other: "{count} autres",
    },
    label: {
      one: "Dépenses réparties sur {count} catégorie",
      other: "Dépenses réparties sur {count} catégories",
    },
  },

  wallets: {
    refreshQuotes: "Actualiser les cours",
    refreshingQuotes: "Actualisation…",
    quotesRefreshed: "Cours actualisés",
    value: "Valeur",
    invested: "Versé",
    profitLoss: "Gain ou perte",
    namePea: "Plan d'épargne en actions",
    nameCto: "Compte-titres ordinaire",
    nameAv: "Assurance vie",
    namePer: "Plan d'épargne retraite",
    nameCrypto: "Cryptomonnaies",
    rangeAll: "Tout",
    positions: "Positions",
    orderBy: "Trier",
    orderByName: "Nom",
    orderByInvested: "Versé",
    noItems:
      "Rien dans ce compte pour l'instant. Ajoutez ce que vous y détenez pour suivre ce que vous avez versé et ce que ça vaut.",
    editPosition: "Modifier {name}",
    investedSuffix: "versés",
    fundingLabel: "Versements mensuels",
    perMonth: "par mois",
    emptyTitle: "Aucun placement suivi pour l'instant",
    emptyBody:
      "Ajoutez ce que vous détenez sur chaque compte pour suivre ce que vous avez versé et ce que ça vaut aujourd'hui.",
    emptyTitleMobile: "Suivez vos placements",
    emptyBodyMobile:
      "Votre PEA, votre compte-titres et vos cryptos, au même endroit.",
    trackBody:
      "Un versement récurrent vers un placement apparaît ici tout seul.",
    addBtcForValue:
      "Indiquez combien de bitcoins vous détenez pour voir leur valeur du jour",
    addSharesForValue:
      "Indiquez combien de parts vous détenez pour voir leur valeur du jour",
    returnTitle: "Rendement par an",
    returnBody:
      "Calculé sur chacun de vos versements, à sa date\u00A0: verser un peu chaque mois est comparé équitablement à un gros versement unique.",
    summaryTitle: "Vos placements",
    summarySavings: "+ {amount} sur vos livrets · {total} en tout",
    contributionStreak: {
      one: "{count} mois de versement",
      other: "{count} mois de versements d'affilée",
    },
    nextContributionOn: "Prochain versement\u00A0: {date} · {amount}",
    inWallet: "Dans votre {wallet}",
    priceMove: "Cours sur la période\u00A0: {change}",
    holdingsTitle: "Toutes vos lignes",
    holdingsBody:
      "Ce que vous détenez sur tous vos comptes, de la plus grosse ligne à la plus petite.",
    holdingsWeight: "Part",
    holdingsReturn: "Votre gain",
    holdingsPrice: "Cours",
    holdingsShare: "{share} de vos placements",
    holdingsNote:
      "«\u00A0Votre gain\u00A0» compare ce que vous avez versé à ce que la ligne vaut aujourd'hui. «\u00A0Cours\u00A0» est ce que le titre lui-même a fait sur la période choisie\u00A0: les deux diffèrent dès qu'on achète en plusieurs fois.",
  },

  fundCost: {
    title: "Frais des fonds",
    weightedSuffix: "par an, en moyenne",
    emptyBody:
      "Indiquez les frais annuels de chaque fonds — le pourcentage « frais courants » de sa fiche d'information, le DIC — et ceci devient un montant en euros. Ce sont souvent les frais les plus lourds d'un portefeuille, et ils n'apparaissent sur aucun relevé.",
    aYearOn: "par an sur",
    overYears: "sur {years} ans à ce montant",
    cheapestPrefix: "Votre ligne la moins chère est",
    cheapestAt: "à {charge}. À ce taux, les mêmes",
    wouldCost: "coûteraient",
    differenceOf: "— soit",
    aYear: "de différence par an.",
    missingCharge: {
      one: "{count} ligne sans frais renseignés",
      other: "{count} lignes sans frais renseignés",
    },
    partialSuffix: ", ce total est donc partiel.",
  },

  monthClose: {
    keptIn: "Économisé en {month}",
    runExtended: {
      one: "Série prolongée\u00A0: {count} mois d'affilée",
      other: "Série prolongée\u00A0: {count} mois d'affilée",
    },
    runRecord: {
      one: "Nouveau record\u00A0: {count} mois d'affilée",
      other: "Nouveau record\u00A0: {count} mois d'affilée",
    },
    closeMonth: "Faire le bilan de {month}",
    balancePrompt:
      "Combien votre compte contenait-il le {date}\u00A0? Additionnez les comptes d'où partent vos dépenses courantes — un seul chiffre suffit.",
    baselineNote:
      "Ce premier bilan ne fixe que le point de départ. Il n'y a encore rien à comparer\u00A0; le mois prochain, si.",
    sameDayNote:
      "Relevez-le le même jour chaque mois. Ainsi les paiements par carte encore en route faussent la lecture de la même façon à chaque fois, et les mois restent comparables.",
    working: "Calcul…",
    seeWhatThatMeans: "Voir ce que cela donne",
    couldNotWorkOut: "Impossible de calculer cela.",
    couldNotClose: "Impossible de faire le bilan du mois.",
    startingPointSet: "Point de départ fixé",
    somethingMissing: "Le compte contient plus que prévu",
    youKept: "Vous avez économisé {amount}",
    costMoreThanItBrought: "{month} a coûté plus qu'il n'a rapporté",
    keptRate:
      "{rate} de ce qui est entré, en comptant ce que vous avez mis de côté.",
    keptRateUnknown: "En comptant ce que vous avez mis de côté.",
    cameIn: "Entré",
    recordedSpending: "Dépenses enregistrées",
    setAside: "Épargne et placements",
    neverRecorded: "Jamais enregistré",
    overAllowance: "C'est {over} au-delà de votre marge de {cap}.",
    insideAllowance: "Dans votre marge de {cap}, il vous reste {spare}.",
    normalMonth: "Un mois normal chez vous tourne autour de {amount}.",
    unrecordedBlurb:
      "Des dépenses dont l'application n'a jamais entendu parler — les restaurants, les tournées, ce qu'on achète en rentrant. Rien à corriger, juste bon à savoir.",
    closing: "Bilan en cours…",
    changeTheBalance: "Modifier le solde",
    done: "Terminé",
    reopen: "Ce solde était faux — réouvrir le mois",
    reopenShort: "Ce solde était faux — réouvrir",
    close: "Fermer",
    balanceOn: "Solde au {date}",
    unexplainedCredit:
      "Le compte contient {amount} de plus que vos opérations ne l'expliquent. Souvent, un revenu pas encore noté — ou une dépense, ou un versement sur vos placements, noté deux fois.",
    runwayBought: {
      one: "De quoi couvrir {count} jour de vos dépenses fixes.",
      other: "De quoi couvrir {count} jours de vos dépenses fixes.",
    },
    setStartingBalance: "Fixez votre solde de départ",
    inviteBaseline:
      "Saisissez ce que votre compte contient réellement aujourd'hui. Dès le mois prochain, l'application pourra le comparer à ce qu'elle a enregistré et vous dire ce qu'elle n'a jamais vu — des espèces, un paiement oublié, une carte que vous ne suivez pas.",
    inviteAllowance:
      "Restez sous {cap} de dépenses non notées pour garder la série en vie.",
    inviteNormal:
      "Un mois normal chez vous tourne autour de {amount} que l'application ne voit jamais.",
    inviteBare:
      "Un seul solde, et l'application peut calculer ce qu'elle n'a jamais vu.",
    waitBody:
      "{month} ne se fait pas tout seul\u00A0: le solde de ces comptes au {date} ne peut pas être lu.",
    waitLapsed: "consentement terminé, à renouveler sur open-banking.io",
    waitNoRows: "pas encore de relevé à cette date",
    waitNoBalance: "la banque ne donne pas le solde après chaque opération",
    waitDayIncomplete: "la journée n'est pas complète dans le relevé",
    closeTheMonth: "Faire le bilan du mois",
    filledFromBank:
      "Rempli depuis votre banque. Modifiez-le si le jour de lecture n'est pas aujourd'hui.",
    balanceUnreadable:
      "Cela ne ressemble pas à un montant. Essayez plutôt {example}.",
    balancePlaceholder: "2400,50",
    reopened: "{month} réouvert",
    baselineSet:
      "{amount} au {date}\u00A0: faites le bilan du mois prochain et l'application pourra commencer à vous dire ce qu'elle n'a jamais vu.",
  },

  inbox: {
    fromYourBank: "De votre banque",
    review: "À vérifier",
    needsCategory: "Attend une catégorie",
    nothingWaiting: "Rien en attente",
    fetching: "Récupération…",
    fetchEverything: "Tout récupérer",
    pickCategoryFirst: "Choisissez d'abord une catégorie",
    add: "Ajouter",
    done: "Terminé",
    close: "Fermer",
    filterCategories: "Filtrer les catégories",
    filterCategoriesPlaceholder: "Filtrer les catégories…",
    taughtIt:
      "Tout ce que l'application reconnaissait déjà est passé directement. Répondre à celles-ci le lui apprend pour la prochaine fois.",
    leaveOut: "Laisser de côté",
    recentlyDecided: "Décidé récemment",
    putOneBack:
      "Remettez-en une en attente si elle est partie au mauvais endroit.",
    leftOut: "laissée de côté",
    inYourLedger: "dans votre journal",
    move: "Déplacer",
    changeCategory: "Changer de catégorie",
    undo: "Annuler",
  },

  inboxGroups: {
    groups: { one: "{count} groupe", other: "{count} groupes" },
    entries: { one: "{count} ligne", other: "{count} lignes" },
    fileAll: "Tout classer",
    leaveOutAll: "Tout laisser de côté",
    showRows: "Afficher les lignes",
    hideRows: "Masquer les lignes",
    mixed:
      "Vous avez classé ce commerçant de plusieurs façons, donc chaque ligne est demandée à part.",
    groupLabel: "{name}, {entries}, {amount}",
    filed: {
      one: "{count} ligne classée dans {category}",
      other: "{count} lignes classées dans {category}",
    },
    alreadyRecorded: {
      one: "{count} était déjà dans votre journal",
      other: "{count} étaient déjà dans votre journal",
    },
    leftOut: {
      one: "{count} ligne laissée de côté",
      other: "{count} lignes laissées de côté",
    },
    putBack: {
      one: "{count} ligne est de nouveau à vérifier",
      other: "{count} lignes sont de nouveau à vérifier",
    },
    taught: {
      one: "{count} commerce appris pour la prochaine fois.",
      other: "{count} commerces appris pour la prochaine fois.",
    },
    allFiled: "Tout est classé.",
    /* The phone's review, one group at a time. */
    whichCategory: "Quelle catégorie\u00A0?",
    recentCategories: "Récentes",
    keyboardHint:
      "↑ ↓ pour naviguer · Entrée pour classer · L pour laisser de côté",
  },

  selectionBar: {
    region: "Opérations sélectionnées",
    regionMobile: {
      one: "{count} opération sélectionnée",
      other: "{count} opérations sélectionnées",
    },
    countSelected: "{count} sélectionnées",
    move: "Déplacer",
    moveTo: {
      one: "Déplacer {count} opération vers",
      other: "Déplacer {count} opérations vers",
    },
    moving: "Déplacement…",
    confirmMove: "Oui, les déplacer",
    pickCategory: "Choisir une catégorie",
    delete: "Supprimer",
    deleting: "Suppression…",
    confirmDelete: "Oui, supprimer",
    cancel: "Annuler",
    clear: "Vider la sélection",
    fromRecurring: {
      one: "{count} vient d'une opération récurrente",
      other: "{count} viennent d'opérations récurrentes",
    },
  },

  calendarView: {
    monthlyCalendar: "Calendrier du mois",
    dayLabel: "{day} — {entries}",
    pulseStillToCome: "{amount} encore à venir",
    pulseOut: "{amount} sortis",
    pulseIn: "{amount} entrés",
    pulsePlannedOut: "{amount} prévus en sortie",
    pulsePlannedIn: "{amount} prévus en entrée",
    pulseNothing: "rien ce jour-là",
    inAndOut: "{income} en entrée · {outflow} en sortie",
    selectedDay: "Détail du jour sélectionné",
    noTransactions: "Aucune opération",
    emptyTitle: "Rien ce jour-là",
    emptyBody: "Ajoutez une opération ou choisissez une autre date.",
    emptyBodyMobile: "Ajoutez ce qui s'est passé.",
    recurring: "Récurrent",
    all: "Tout",
  },

  auth: {
    signIn: "Se connecter",
    signInHeading: "Connectez-vous pour suivre vos finances",
    signingIn: "Connexion…",
    signUp: "S'inscrire",
    createAccount: "Créer un compte",
    creating: "Création…",
    email: "E-mail",
    emailAddress: "Adresse e-mail",
    password: "Mot de passe",
    passwordPlaceholder: "Votre mot de passe",
    showPassword: "Afficher le mot de passe",
    hidePassword: "Masquer le mot de passe",
    pleaseWait: "Un instant…",
    withGoogleSignIn: "Se connecter avec Google",
    withGoogleSignUp: "S'inscrire avec Google",
    withGoogleContinue: "Continuer avec Google",
    withPasskey: "Se connecter avec une clé d'accès",
    invalidCredentials: "Identifiants incorrects",
    haveAccount: "Vous avez déjà un compte\u00A0?",
    legalConsent:
      "En créant un compte, vous acceptez les {terms} et la {privacy}.",
    termsLink: "conditions d'utilisation",
    privacyLink: "politique de confidentialité",
    noAccount: "Pas de compte\u00A0?",
    noAccountYet: "Pas encore de compte\u00A0?",
    createOne: "En créer un",
    or: "ou",
    welcomeBack: "Content de vous revoir",
    signUpHeading: "Commencez à suivre vos revenus et vos dépenses",
    linkExpired: "Lien de connexion expiré ou invalide. Veuillez réessayer.",
    confirmLinkExpired:
      "Ce lien de confirmation a expiré ou a déjà servi. Si votre adresse est déjà confirmée, connectez-vous\u00A0; sinon, inscrivez-vous de nouveau avec la même adresse pour recevoir un nouveau lien.",
    confirmPassword: "Confirmez le mot de passe",
    checkInboxHeading: "Vérifiez vos e-mails",
    checkInboxBody:
      "Un lien de confirmation vient de partir à {email}. Ouvrez-le, sur n'importe quel appareil, pour activer votre compte.",
    checkInboxSpam:
      "Rien d'ici quelques minutes\u00A0? Regardez dans vos indésirables.",
    checkInboxThenSignIn:
      "Le lien s'ouvre dans votre navigateur. Une fois l'adresse confirmée, revenez ici et connectez-vous.",
    resendConfirmation: "Renvoyer l'e-mail",
    resendingConfirmation: "Envoi…",
    resendIn: "Renvoyer dans {seconds}\u00A0s",
    confirmationResent: "C'est reparti\u00A0: regardez votre boîte de réception.",
    wrongAddress: "Pas la bonne adresse\u00A0?",
    changeAddress: "La modifier",
    alreadyConfirmed: "Adresse confirmée\u00A0?",
    redirecting: "Redirection…",
    finishingSignIn: "Connexion en cours…",
    googleStartFailed: "Impossible de lancer la connexion avec Google.",
    googleCancelled: "Connexion avec Google annulée.",
    googleFailed: "Impossible de terminer la connexion avec Google.",
    waitingForPasskey: "En attente de la clé d'accès…",
    forgotPassword: "Mot de passe oublié\u00A0?",
    resetHeading: "Réinitialiser votre mot de passe",
    resetBody:
      "Saisissez votre adresse e-mail et nous vous enverrons un lien pour choisir un nouveau mot de passe.",
    sendResetLink: "Envoyer le lien",
    sendingResetLink: "Envoi…",
    resetSent:
      "S'il existe un compte pour {email}, un lien vient de partir. Regardez votre boîte de réception, et vos indésirables.",
    backToSignIn: "Retour à la connexion",
    newPasswordHeading: "Choisir un nouveau mot de passe",
    newPasswordBody:
      "Il remplace l'ancien partout où vous vous connectez avec votre e-mail.",
    newPassword: "Nouveau mot de passe",
    confirmNewPassword: "Confirmez le nouveau mot de passe",
    saveNewPassword: "Enregistrer le nouveau mot de passe",
    savingNewPassword: "Enregistrement…",
    passwordChanged: "Votre mot de passe a été modifié.",
    openApp: "Ouvrir Pluclair",
    askForNewLink: "Demander un nouveau lien",
    resetLinkExpired:
      "Ce lien a expiré ou a déjà servi. Demandez-en un nouveau ci-dessous.",
    resetNeedsLink:
      "Cette page s'ouvre depuis le lien d'un e-mail de réinitialisation. Demandez-en un nouveau si le vôtre a expiré.",
    resetFinishOnWeb:
      "Ouvrez le lien sur n'importe quel appareil pour choisir un nouveau mot de passe, puis connectez-vous ici avec celui-ci.",
  },

  position: {
    fromRecurring: "Depuis une opération récurrente",
    customHolding: "Ligne personnalisée",
    noRecurringAvailable:
      "Aucune opération récurrente disponible pour ce compte. Créez-en une dans Récurrents, ou utilisez une ligne personnalisée.",
    nameLabel: "Nom",
    namePlaceholder: "ex. ETF MSCI World",
    costBasis: "Total versé (ce que ça vous a coûté)",
    costBasisHint:
      "Le total versé que votre courtier indique pour cette ligne. Sert à calculer le gain ou la perte. Les achats confirmés ensuite s'y ajoutent d'eux-mêmes\u00A0; retapez-le pour repartir du chiffre de votre courtier.",
    changeFundPrefix: "Changez le fonds sur la page",
    changeFundLink: "Récurrents",
    changeFundSuffix: ".",
    linkEtfPrefix: "Liez d'abord votre ETF depuis",
    linkEtfLink: "Récurrents → {name}",
    linkEtfSuffix: ", puis saisissez le nombre total de parts ci-dessous.",
    chargePlaceholder: "ex. 0,20",
    isinLabel: "ISIN (facultatif)",
    isinHint:
      "Douze caractères, sur le DIC (document d'informations clés) ou la fiche du fonds. Pluclair en a besoin pour lire ce que contient le fonds\u00A0; les actions et le bitcoin peuvent rester vides.",
    moneyWeightedReturn: "Rendement par an",
    amountIn: "versés",
    amountNow: "aujourd'hui",
    returnExplainer:
      "Calculé sur chacun de vos versements, à sa date\u00A0: verser un peu chaque mois est comparé équitablement à un gros versement unique. Le gain en euros seul avantagerait l'argent resté placé le plus longtemps.",
    returnByAccount: "Par compte",
    allocationIntroTargets:
      "Chaque barre est la part d'un compte aujourd'hui\u00A0; le trait marque la part visée.",
    shareNowTarget: "{share} aujourd'hui · cible {target}",
    onTarget: "Dans la cible",
    aboveTarget: "au-dessus de la cible",
    belowTarget: "en dessous de la cible",
    pointsAbove: {
      one: "{count} point au-dessus de la cible",
      other: "{count} points au-dessus de la cible",
    },
    pointsBelow: {
      one: "{count} point en dessous de la cible",
      other: "{count} points en dessous de la cible",
    },
    allOnTarget: "Chaque compte est dans sa cible.",
    nextContributionBefore: "Répartissez vos prochains",
    nextContributionAfter:
      "ainsi pour revenir vers vos cibles, sans rien vendre\u00A0:",
    splitItemTo: "vers {wallet}",
    noTargetHint:
      "Choisissez la répartition voulue\u00A0: vous verrez l'écart de chaque compte et où placer votre prochain versement.",
    editTargets: "Modifier les cibles",
    targetNow: "aujourd'hui {share}",
    targetTotalComplete: "Total 100\u00A0%",
    targetTotalShort: "{left}\u00A0% restant à répartir",
    targetTotalOver: "{over}\u00A0% de trop",
    useCurrentSplit: "Partir de la répartition actuelle",
    removeTargets: "Supprimer les cibles",
    targetsRemoved: "Cibles supprimées",
    allocationView: "Vue de la répartition",
    viewTotal: "Total",
    viewMonthly: "Mensuel",
    monthlyIntroBefore: "Comment vos",
    monthlyIntroAfter: "par mois se répartissent entre vos comptes.",
    shareOfEachMonth: "{share} de chaque mois",
    shareOfEachMonthTarget: "{share} de chaque mois · cible {target}",
    monthlyNoneTarget: "Aucun versement mensuel · cible {target}",
    monthlyOnTarget: "Vos versements mensuels suivent votre cible.",
    monthlyNothing:
      "Aucun investissement récurrent pour l'instant. Ajoutez-en un dans Récurrents et sa répartition s'affichera ici.",
    peaPaidIn: "Versé",
    peaOfCeiling: "sur {ceiling}",
    peaRoomLeft: "de marge restante",
    peaCashOnly:
      "Seuls les versements comptent dans le plafond\u00A0; la performance, non.",
    addItem: "Ajouter une ligne",
    addCryptoItem: "Ajouter une ligne crypto",
    itemAdded: "Ligne ajoutée",
    itemUpdated: "{name} mis à jour",
    itemRemoved: "{name} retiré",
    pickRecurring: "Choisissez-en un…",
    liveEstimate: "Estimation au cours du marché\u00A0:",
    itemType: "Type de ligne",
    recurringItem: "Opération récurrente associée",
    dcaBitcoin: "Montant fixe chaque mois · Bitcoin sur Bitstack",
    dcaEtf: "Montant fixe chaque mois · ETF défini dans Plan",
    trackedAsset: "Actif suivi",
    trackedEtf: "ETF suivi",
    bitcoin: "Bitcoin",
    totalBtc: "Total BTC",
    totalShares: "Total des parts",
    totalBtcHeld: "Total BTC détenu",
    totalSharesHeld: "Total des parts détenues",
    sharesHeldOptional: "Parts détenues (facultatif)",
    btcHint:
      "Depuis Bitstack — les fractions de BTC sont acceptées (virgule ou point).",
    sharesHint:
      "Depuis votre courtier — les fractions de parts sont acceptées (virgule ou point, ex. 1,1465).",
    manualValuePlaceholder: "Valeur totale de ce compte chez votre courtier",
    marketValuePlaceholder: "Laisser vide pour utiliser le marché",
    brokerValue: "Le total de votre courtier (optionnel)",
    brokerValueHint:
      "Laissez vide — ou tapez 0 — et la valeur est calculée en direct depuis vos parts et le cours du marché. Ne le remplissez que si votre courtier affiche un total différent, puis épinglez-le ci-dessous pour qu'il soit retenu.",
    pinValue: "Utiliser ce chiffre plutôt que le cours du marché",
    pinValueHint:
      "Non épinglé, votre chiffre ne sert que de repli quand aucun cours ne peut être récupéré.",
    manualValueHint:
      "S'il est rempli, ce chiffre remplace la valeur calculée au cours du jour.",
    removeConfirmBody:
      "Retirer cette ligne\u00A0? Vos opérations restent\u00A0; seule la ligne suivie est supprimée.",
    targetPercentFor: "Part visée pour {wallet}, en pourcentage",
    valuedLive: "Valeur au cours du jour",
    valuedPinned: "Valeur\u00A0: votre chiffre",
    valuedManual: "Valeur\u00A0: votre chiffre — aucun cours disponible",
    valuedCost:
      "Valeur\u00A0: ce que vous avez versé — ajoutez les parts pour suivre le cours",
    ongoingChargeLabel: "Frais courants du fonds (optionnel)",
    ongoingChargeHint:
      "Les frais annuels du fonds lui-même, en pourcentage — 0,20 pour 0,20\u00A0%. Ils figurent sur le DIC (document d'informations clés) et n'apparaissent jamais sur un relevé, car ils sont prélevés sur la valeur du fonds. Ce ne sont pas les frais de votre courtier, que Pluclair ne suit pas.",
    perYear: "% par an",
    lookUpCharge: "Chercher les frais sur justETF",
    saving: "Enregistrement…",
    saveItem: "Enregistrer la ligne",
    savePosition: "Enregistrer la position",
    removing: "Retrait…",
    removeFromPortfolio: "Retirer de ce compte",
    removePosition: "Retirer la position",
    confirmRemove: "Oui, retirer",
    cancel: "Annuler",
    close: "Fermer",
    allocation: "Répartition",
    setTargets: "Définir les cibles",
    saveTargets: "Enregistrer les cibles",
    targetsSaved: "Cibles enregistrées",
    saved: "Enregistré",
    save: "Enregistrer",
    openedOn: "Ouvert le",
    peaOpenedLabel: "Indiquer la date d'ouverture du PEA",
    peaOpenedHint:
      "Ajoutez la date d'ouverture pour suivre le cap des cinq ans.",
  },

  month: {
    capsAndGoals: "Budgets et objectifs",
    moreThisMonth: "Plus sur ce mois",
    startingBalanceHint:
      "Indiquez un solde de départ pour commencer à faire le bilan de vos mois",
    actionReopen: "Réouvrir",
    actionReview: "Vérifier",
    actionClose: "Faire le bilan",
    actionStart: "Commencer",
    actionConfirm: "Confirmer",
    actionImport: "Importer",
    todo: "À faire",
    todoLess: "Replier",
    attentionArrived: {
      one: "{count} opération ressemble à une récurrente : c'est arrivé ?",
      other:
        "{count} opérations ressemblent à des récurrentes : c'est arrivé ?",
    },
    attentionPurchases: {
      one: "{count} achat dans un compte à confirmer",
      other: "{count} achats dans un compte à confirmer",
    },
    attentionStatement: "Le relevé de {month} n'est pas encore importé",
    attentionSwallowed: {
      one: "{count} opération bancaire a été fusionnée avec une opération récurrente",
      other:
        "{count} opérations bancaires ont été fusionnées avec des opérations récurrentes",
    },
    attentionInbox: {
      one: "{count} opération attend une catégorie",
      other: "{count} opérations attendent une catégorie",
    },
    attentionBaseline:
      "Saisissez une fois le solde de votre compte, pour commencer à capter les dépenses que l'application ne voit jamais",
    attentionReadyToClose: "{month} est prêt pour son bilan",
    attentionProposals: {
      one: "{count} opération a l'air de revenir",
      other: "{count} opérations ont l'air de revenir",
    },
    streakInARow: "{count} d'affilée",
    bestStreak: "record {count}",
  },

  common: {
    undo: "Annuler",
    putBack: "Remis en place",
    previousMonth: "Mois précédent",
    nextMonth: "Mois suivant",
    pickAMonth: "Choisir un mois",
    showYear: "Afficher {year}",
    thisMonth: "Ce mois-ci",
    backToThisMonth: "Revenir à ce mois-ci",
    previousYear: "Année précédente",
    nextYear: "Année suivante",
    monthClosed: "bilan fait",
    monthRecords: "opérations",
    close: "Fermer",
    closeSheet: "Fermer le panneau",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    accountMenu: "Menu du compte",
    closeAccountMenu: "Fermer le menu du compte",
    view: "Vue",
    save: "Enregistrer",
    loading: "Chargement",
    add: "Ajouter",
    change: "Modifier",
    remove: "Retirer",
    cancel: "Annuler",
    delete: "Supprimer",
    working: "En cours…",
    signOut: "Se déconnecter",
    chartMode: "Mode du graphique",
    chartRange: "Période du graphique",
    unrealisedProfitLoss: "Gain ou perte à ce jour",
    unrecordedAllowance: "Marge pour les dépenses non notées",
    removePasskey: "Retirer la clé d'accès",
    remindersOff: "Rappels désactivés",
    remindersNeedPermission: "Les rappels demandent l'autorisation de notifier",
    typeDeleteToConfirm: "Tapez DELETE pour confirmer.",
    product: "Le produit",
    account: "Compte",
    marketing: "Présentation",
    nearbyPages: "Pages voisines",
    needsYou: "À votre attention",
    arrivedCharges: "Opérations récurrentes qui semblent arrivées",
    clearInstrument: "Retirer l'instrument sélectionné",
    searchInstrument: "Chercher par nom ou ISIN…",
    clearDate: "Effacer la date",
    date: "Date",
    pickADate: "Choisir une date",
    setUp: "Configuration",
    usePassword: "Utiliser le mot de passe",
    browserNotifications: "Notifications du navigateur",
    showAmounts: "Afficher les montants",
    hideAmounts: "Masquer les montants",
  },

  apkUpdate: {
    channelName: "Mises à jour",
    notificationTitle: "Pluclair {version} est disponible",
    notificationBody: "Touchez pour la télécharger et l’installer.",
    update: "Mettre à jour",
    downloading: "Téléchargement…",
    downloadingPercent: "Téléchargement… {percent} %",
    install: "Installer",
    installHint: "Android vous demande de confirmer la mise à jour — la première fois, aussi d’autoriser Pluclair à installer des applications.",
    failed: "Le téléchargement n’a pas abouti. Vous pouvez la récupérer sur le site.",
    fromSite: "Télécharger depuis le site",
  },

  design: {
    section: "Apparence",
    settingLabel: "Design",
    footer:
      "Change les couleurs et les polices, rien d'autre. Le logo et les écrans restent les mêmes.",
    nuit: {
      name: "Nuit",
      hint: "Sombre, éclairé par derrière. L'original.",
    },
    papier: {
      name: "Papier",
      hint: "Clair, comme un registre sur papier.",
    },
    bento: {
      name: "Bento",
      hint: "Clair, des tuiles blanches aux coins arrondis.",
    },
    console: {
      name: "Console",
      hint: "Noir, des chiffres en chasse fixe.",
    },
  },

  locale: {
    settingLabel: "Langue",
    settingHint:
      "Change chaque mot de l'application. Les chiffres suivent aussi.",

    suggest: {
      title: "Lire Pluclair en français\u00A0?",
      body: "Vous pouvez changer à tout moment depuis votre profil.",
      accept: "Passer au français",
      dismiss: "Rester en français",
    },
  },

  units: {
    thousands: "{value}\u00A0k",
    perYear: "{rate} par an",
    percent: "{value}\u00A0%",
    months: "{value} mois",
  },

  recurrence: {
    weekly: "Hebdomadaire · {day}",
    yearly: "Annuel · {day} {month}",
    monthly: "Mensuel · le {day}",
    everyTwoMonths: "Tous les 2 mois · le {day} ({months})",
    quarterly: "Trimestriel · le {day} ({months})",
    twiceYearly: "Semestriel · le {day} ({months})",
    someMonths: "Certains mois · le {day} ({months})",
    monthlyExcept: "Mensuel sauf {months} · le {day}",
    fromDate: "à partir de {date}",
    untilDate: "jusqu'en {date}",
  },

  pullAge: {
    never: "jamais",
    justNow: "à l'instant",
    minutes: "il y a {count} min",
    hours: { one: "il y a {count} heure", other: "il y a {count} heures" },
    yesterday: "hier",
    days: { one: "il y a {count} jour", other: "il y a {count} jours" },
  },

  calendar: {
    today: "Aujourd'hui",
    yesterday: "Hier",
  },

  list: {
    conjunction: "{first} et {last}",
    more: "{names} et {count} de plus",
  },

  selection: {
    deleteConfirm: {
      one: "Supprimer {count} opération\u00A0?",
      other: "Supprimer {count} opérations\u00A0?",
    },
    deletePermanent: "C'est irréversible.",
    deleteAllRecurring: {
      one: "Elle vient d'une opération récurrente\u00A0: elle ne sera pas rajoutée ce mois-ci.",
      other:
        "Elles viennent d'opérations récurrentes\u00A0: elles ne seront pas rajoutées ce mois-ci.",
    },
    deleteSomeRecurring:
      "{count} d'entre elles viennent d'opérations récurrentes\u00A0: celles-là ne seront pas rajoutées ce mois-ci.",
    typeChangeAll: {
      one: "Elle change de type de catégorie, donc les totaux des mois passés et les dépenses non notées vont bouger.",
      other:
        "Toutes changent de type de catégorie, donc les totaux des mois passés et les dépenses non notées vont bouger.",
    },
    typeChangeSome:
      "{count} d'entre elles changent de type de catégorie, donc les totaux des mois passés et les dépenses non notées vont bouger.",
    rulesLeftBehind: {
      one: "{names} restera classé à l'ancienne, car une opération plus récente n'est pas sélectionnée.",
      other:
        "{names} resteront classés à l'ancienne, car des opérations plus récentes ne sont pas sélectionnées.",
    },
    rulesRewritten: "Désormais {names} sera classé en {target}.",
    recurringKeepCategory:
      "{count} proviennent d'opérations récurrentes, qui garderont leur propre catégorie.",
  },

  bankReview: {
    moneyIn: "De l'argent arrive — dites ce que c'était",
    possibleRefund:
      "On dirait un remboursement d'un endroit où vous dépensez d'habitude",
    needsALook: "Espèces ou virement — pas encore une dépense",
    noSuchCategory: "Aucune catégorie pour ce genre de dépense pour l'instant",
    possibleDuplicate: "Vous l'avez peut-être déjà saisi",
    unknownMerchant: "Première fois ici",
    waiting: "En attente",
  },

  swallowed: {
    title: {
      one: "{count} ligne bancaire a été fusionnée sans vous demander",
      other: "{count} lignes bancaires ont été fusionnées sans vous demander",
    },
    body: "Pluclair a décidé que c'étaient des opérations récurrentes déjà écrites — parfois des achats faits chez le courtier, que la banque ne voit jamais — sur la seule foi d'un montant identique à cinq jours près. Sur un relevé plein de petites sommes rondes, ça ne suffit pas\u00A0: la plupart sont probablement de vraies dépenses qui ne sont jamais arrivées dans votre journal. Les rouvrir les remet dans la boîte de revue, à vous de juger.",
    reopenAll: "Toutes les rouvrir",
    reopening: "Réouverture…",
    reopened: "Rouvertes",
  },

  investmentReturn: {
    noContributions: "Aucun versement pour l'instant",
    tooShort: "Trop récent pour être annualisé",
    notSolvable: "Pas assez d'historique",
  },

  categoryType: {
    income: "Revenu",
    expense: "Dépense",
    savings: "Épargne",
    investment: "Investissement",
  },

  facts: {
    income: "Argent entré",
    expenses: "Argent sorti",
    savings: "Épargne et placements",
    remaining: "Reste",
    investments: "Investi",
    savingsRate: "Taux d'épargne",
    expensesPrevious: "Argent sorti sur les mêmes jours de {month}",
    expensesVsPrevious: "Écart avec {month}",
    expensesVsPreviousMissing: "Écart avec le mois dernier",
    expensesVsPreviousNote:
      "la même période dans les deux mois, pas un mois entier contre une partie",
    kept: "Économisé",
    keptRate: "Économisé, en part de ce qui est entré",
    unrecorded: "Dépenses non notées",
    unrecordedNote: "mesuré sur le solde du compte, pas estimé",
    cashChange: "De combien le compte a varié",
    unrecordedSoFar: "Dépenses non notées à ce jour",
    unrecordedSoFarNote: "mesuré, et pas définitif avant le bilan du mois",
    onHand: "Ce que les comptes contiennent",
    committed: "Doit encore partir",
    arriving: "Doit encore arriver",
    free: "À vous de dépenser",
    unrecordedAllowance: "Marge pour les dépenses non notées",
    unrecordedAllowanceNote: "une marge fixée d'après son propre historique",
    unrecordedOver: "Dépenses non notées au-delà de la marge",
    unrecordedBaseline: "Dépenses non notées habituelles",
    unrecordedBaselineNote:
      "la médiane de vos bilans passés, pour qu'un seul voyage ne la déplace pas",
    streak: "Mois d'affilée dans la marge",
    bestStreak: "Meilleure série à ce jour",
    investedValue: "Valeur investie",
    inboxPending: "Opérations encore sans catégorie",
    chargesUnconfirmed: "Opérations récurrentes pas encore confirmées",
  },

  categoryFacts: {
    normal: "Un mois normal",
    latest: "En {month}",
    drift: "L'écart avec ses mois d'avant, sur un mois",
    oddMonth: "De combien ce mois s'écarte d'un mois normal",
    monthsActive: "Mois où quelque chose est enregistré",
    shareOfMonth: "Part de tout ce qui est sorti ce mois-là",
  },

  pulse: {
    headlineLeft: "Reste ce mois-ci",
    headlineShort: "Il manque",
    headlineFree: "À vous de dépenser",
    noBalance:
      "Faites le bilan d'un mois pour voir ce qu'il y a vraiment sur le compte.",
    nothingDue: "Plus rien n'est prévu ce mois-ci.",
    afterLeaving: "Après tout ce qui doit encore partir.",
    includingArriving: "Y compris ce qui doit encore arriver.",
    afterBoth:
      "Après ce qui doit encore partir, et ce qui doit encore arriver.",
  },

  monthCloseHistory: {
    title: "Bilans des mois",
    normalMonthCost:
      "Un mois normal vous coûte environ {amount} que l'application ne voit jamais.",
    oneMoreForBaseline:
      "Encore un bilan, et il y aura un mois normal auquel vous comparer.",
    closeFromSurface:
      "Faites le bilan d'un mois depuis {surface} et il apparaîtra ici.",
    allowanceHint:
      "Ce que vous acceptez de dépenser sans l'enregistrer. Rester en dessous, c'est ce qui garde une série vivante.",
    useSuggested: "Utiliser {amount}",
    needMoreForSuggestion:
      "Faites le bilan d'un mois de plus, et l'application pourra suggérer un montant à partir de vos propres dépenses.",
    readingDayHeading: "Jour de lecture",
    readingDayHint:
      "Le jour du mois suivant où vous relevez le solde. Plus tard est plus sûr avec une carte à débit différé, car les dépenses par carte du mois doivent avoir été prélevées. Le plus important est que ce soit toujours le même jour.",
    startingPoint: "Point de départ",
    needsLook:
      "À vérifier — plus sur le compte que ce que les opérations permettent",
    neverRecordedAmount: "{amount} jamais enregistré",
    keptPercent: "{rate}\u00A0% économisé",
    saved: "Enregistré",
  },

  runway: {
    underAMonth: "Moins d'un mois de dépenses fixes.",
    months: "{count} mois de dépenses fixes.",
  },

  allocation: {
    income: "Revenus",
    expenses: "Dépenses",
    savings: "Épargne",
    investments: "Investissements",
    remaining: "Reste",
    available: "Disponible",
    other: "Autre",
  },

  pea: {
    matured: "Plus de cinq ans — les retraits conservent la fiscalité du plan.",
    thisMonth: "Les cinq ans sont atteints ce mois-ci.",
    inMonths: {
      one: "Un mois avant les cinq ans.",
      other: "{count} mois avant les cinq ans.",
    },
    inYears: "{years} avant les cinq ans.",
    inYearsAndMonths: "{years} et {months} avant les cinq ans.",
    yearCount: { one: "{count} an", other: "{count} ans" },
    // "mois" does not change in the plural.
    monthCount: { one: "{count} mois", other: "{count} mois" },
  },

  comparison: {
    flat: "À peu près identique, comparé à {when}.",
    up: "{amount} de plus, comparé à {when}.",
    down: "{amount} de moins, comparé à {when}.",
    thisPointIn: "la même période en {month}",
  },

  budgetView: {
    currentOption: "Actuel · {date}",
    monthEndOption: "Fin de mois · {date}",
    currentHint:
      "Jusqu'à aujourd'hui seulement — dépenses et achats de placements à venir non comptés.",
    monthEndHint:
      "Inclut toutes les échéances dues ce mois-ci, achats de placements compris.",
  },

  notificationKinds: {
    recap: {
      label: "Le récap du lundi",
      hint: "Votre semaine en quelques chiffres, le lundi matin.",
    },
    overdraft: {
      label: "Risque de découvert",
      hint: "Quand le solde prévu passe sous zéro avant la fin du mois.",
    },
    close: {
      label: "Bilan du mois",
      hint: "Le jour où noter votre solde, et quand votre banque l'a fait pour vous.",
    },
    bigCharge: {
      label: "Grosse dépense demain",
      hint: "La veille d'une opération plus forte que d'habitude, ou annuelle.",
    },
    arrived: {
      label: "Opération arrivée",
      hint: "Quand un salaire ou une opération prévue semble être passé.",
    },
    dca: {
      label: "Vos DCA",
      hint: "Quand la paie arrive et deux jours avant le 1er, ce qu'il faut envoyer au courtier\u00A0; le lendemain d'un achat dans vos placements, pour dire s'il est passé.",
    },
    spending: {
      label: "Nouvelles dépenses",
      hint: "Quand votre banque apporte un paiement\u00A0: le commerce et le montant.",
    },
    review: {
      label: "Opérations à classer",
      hint: "Quand votre banque a apporté des opérations sans catégorie.",
    },
    milestone: {
      label: "Nouveau palier",
      hint: "Quand ce que vous avez mis de côté et placé passe un palier.",
    },
    year: {
      label: "Votre année",
      hint: "En janvier, l'année passée en quelques chiffres.",
    },
    property: {
      label: "Immobilier",
      hint: "La moitié d'un prêt remboursée, sa dernière échéance, une nouvelle estimation d'après les ventes.",
    },
    monthOpen: {
      label: "Nouveau mois",
      hint: "Le 1er, quand le mois commence.",
    },
    bank: {
      label: "Connexion bancaire",
      hint: "Quand il faut la renouveler, ou si elle s'est arrêtée.",
    },
    statement: {
      label: "Relevé du mois",
      hint: "Le 5, si le relevé du mois passé n'est pas encore importé.",
    },
    community: {
      label: "Entraide",
      hint: "Une réponse à votre question, ou votre réponse marquée « Résolu ».",
    },
  },
  dcaTransfer: {
    stripToSend: "à préparer",
    stripSent: "envoyé",
    stripUnseen: "pas encore vu",
    funded: "Payé par le virement",
    fundedFor: "{name}\u00A0: payé par le virement au courtier",
    headerTitle: "Virement au courtier",
    headerWhen: {
      one: "Le 1er de chaque mois · {count} DCA coché",
      other: "Le 1er de chaque mois · {count} DCA cochés",
    },
    plannedFor: "Pour les DCA prévus en {month}",
    dueBy: "À envoyer pour le {date}",
    lateDue: "Prévu le {date} — envoyé un peu plus tard, il compte aussi",
    bankSaw: "Votre banque a vu, le {date}\u00A0:",
    confirm: "C'est bien lui",
    progress: "{done} / {total} DCA passés en {month}",
    allDone: "Tous les DCA prévus en {month} sont passés",
    run: {
      one: "{count} mois",
      other: "{count} mois d'affilée",
    },
    for: "Pour les DCA prévus en {month}\u00A0: {wallets}.",
    margin: "Arrondi, avec 5\u00A0% de marge sur ceux achetés en parts.",
    rounded: "Arrondi aux 50\u00A0€ supérieurs.",
    open: "Voir les DCA",
    otherWallet: "Autres",
  },
  recap: {
    subscriptionRise: "{name} est passé de {from} à {to}.",
    subscriptionNewMonthly:
      "Nouvel abonnement\u00A0: {name}, {amount} par mois.",
    subscriptionNewYearly: "Nouvel abonnement\u00A0: {name}, {amount} par an.",
    subscriptionStoppedMonthly:
      "{name} n'a plus été prélevé depuis plus d'un mois.",
    subscriptionStoppedYearly:
      "{name} n'a plus été prélevé depuis plus d'un an.",
    subscriptionSameKind: {
      music: "Plusieurs abonnements de musique\u00A0: {names}.",
      video: "Plusieurs abonnements vidéo\u00A0: {names}.",
      cloud: "Plusieurs stockages en ligne\u00A0: {names}.",
      phone: "Plusieurs forfaits mobiles\u00A0: {names}.",
      gym: "Plusieurs salles de sport\u00A0: {names}.",
    },
    title: "Votre semaine",
    lastWeek: "{amount} dépensés la semaine dernière.",
    noSpending: "Aucune dépense notée la semaine dernière.",
    monthSame:
      "Depuis le 1er\u00A0: {amount}, comme à la même date en {month}.",
    monthLess:
      "Depuis le 1er\u00A0: {amount}, {delta} de moins qu'à la même date en {month}.",
    monthMore:
      "Depuis le 1er\u00A0: {amount}, {delta} de plus qu'à la même date en {month}.",
    stillToCome: {
      one: "Encore à venir ce mois-ci\u00A0: {amount}, en {count} opération.",
      other:
        "Encore à venir ce mois-ci\u00A0: {amount}, en {count} opérations.",
    },
    aboveNormal: "{name} dépasse déjà un mois normal (autour de {normal}).",
    waiting: {
      one: "{count} opération de votre banque attend sa catégorie.",
      other: "{count} opérations de votre banque attendent leur catégorie.",
    },
    optIn: "Me l'envoyer chaque lundi",
    dismiss: "Vu",
  },
  push: {
    dcaTransfer: {
      title: "À préparer pour {month}\u00A0: {amount}",
      paidTitle: "Salaire arrivé\u00A0: {amount} pour le courtier",
    },
    dca: {
      title: "{name}\u00A0: c'est passé\u00A0?",
      body: "L'achat de {amount} prévu le {date} attend votre réponse sur Le point.",
      titleSeveral: {
        one: "{count} achat à confirmer",
        other: "{count} achats à confirmer",
      },
      bodySeveral: "{names}\u00A0: dites sur Le point s'ils sont passés.",
    },
    bigCharge: {
      title: "Demain\u00A0: {name}",
      body: "{amount} à prévoir, plus que vos opérations récurrentes habituelles.",
      yearly: "{amount} à prévoir — elle ne revient qu'une fois par an.",
      titleSeveral: {
        one: "Demain\u00A0: {count} grosse opération",
        other: "Demain\u00A0: {count} grosses opérations",
      },
    },
    property: {
      halfTitle: "{loan}\u00A0: la moitié est remboursée",
      halfBody: "Il reste {owed} à rembourser sur {property}, jusqu'en {end}.",
      halfBodyOpen: "Il reste {owed} à rembourser sur {property}.",
      lastTitle: "Dernière échéance\u00A0: {loan}",
      lastBody:
        "{loan} est remboursé depuis le {date}\u00A0: {amount} de moins à payer chaque mois.",
      equityTitle: "{property}\u00A0: la moitié est à vous",
      equityBody:
        "Avec vos remboursements, ce qui reste dû est passé sous la moitié de sa valeur estimée ({value}).",
      marketTitle: "Nouvelle estimation\u00A0: {property}",
      marketBody:
        "D'après les dernières ventes publiées, il vaut environ {after}, contre {before} à la lecture précédente.",
      marketBodySame:
        "D'après les dernières ventes publiées, il vaut toujours environ {after}.",
    },
    year: {
      title: "Votre année {year} est prête",
      body: "Ce que l'année a gardé, vos bilans, ce qui a le plus bougé.",
    },
    community: {
      answerTitle: "{handle} vous a répondu",
      answerBody: "Dans Entraide, sur « {title} ».",
      solvedTitle: "Votre réponse a résolu la question",
      reportTitle: "Un signalement dans Entraide",
      reportHiddenTitle: "Masqué par trois signalements",
      reportBody: "« {title} » : à examiner.",
      hiddenTitle: "Un de vos messages est masqué",
      hiddenBody:
        "Dans Entraide, sur « {title} ». La raison est affichée sur le message.",
      settledTitle: "Votre signalement a été examiné",
      settledHidden: "« {title} » est masqué.",
      settledKept:
        "« {title} » reste visible : il ne nous a pas semblé enfreindre les règles.",
      solvedBody:
        "Dans Entraide, « {title} » est marquée « Résolu » grâce à votre réponse.",
    },
    milestone: {
      title: "Nouveau palier\u00A0: {amount}",
      body: "Ce que vous avez mis de côté et placé vient de passer {amount}. Le Plan dit quand viendra le suivant.",
    },
    overdraft: {
      title: "Découvert possible le {date}",
      body: "Avec ce qui est prévu, le compte descendrait à {amount} le {date}, puis remonterait à {end} en fin de mois.",
      bodyStays:
        "Avec ce qui est prévu, le compte descendrait à {amount} le {date} et finirait le mois à {end}.",
    },
    close: {
      title: "Faites le bilan de {month}",
      body: "C'est le jour de lecture\u00A0: notez le solde de votre compte pour voir ce que {month} vous a laissé.",
      bodyRun: {
        one: "C'est le jour de lecture\u00A0: notez le solde de votre compte. Votre série en est à {count} mois.",
        other:
          "C'est le jour de lecture\u00A0: notez le solde de votre compte. Votre série en est à {count} mois.",
      },
    },
    closed: {
      title: "Le bilan de {month} est fait",
      baseline:
        "Votre banque a donné le solde\u00A0: c'est le point de départ des prochains bilans.",
      overRecorded:
        "Votre banque a donné le solde. Il y a plus sur le compte que ce qui est noté pour {month}\u00A0: ouvrez le bilan pour voir l'écart.",
      kept: "Votre banque a donné le solde\u00A0: {month} vous a laissé {amount}.",
      spentMore:
        "Votre banque a donné le solde\u00A0: {month} a coûté {amount} de plus qu'il n'a rapporté.",
      unrecorded: "Dépenses non notées\u00A0: {amount}.",
    },
    monthOpen: {
      title: "Un nouveau mois",
      idle: "Prévoyez ce qui revient, et voyez ce que le mois vous laisse.",
      pending: {
        one: "Il commence avec {count} opération récurrente. Voyez ce qu'il reste.",
        other:
          "Il commence avec {count} opérations récurrentes. Voyez ce qu'il reste.",
      },
    },
    statement: {
      title: "Votre relevé de {month} est prêt\u00A0?",
      body: "Partagez-le à Pluclair, ou déposez-le sur le site\u00A0: ce que Pluclair connaît se range tout seul.",
    },
    arrived: {
      title: {
        one: "Est-ce bien arrivé\u00A0?",
        other: "Sont-ils bien arrivés\u00A0?",
      },
      body: {
        one: "Une opération récurrente semble déjà passée sur votre compte.",
        other:
          "{count} opérations récurrentes semblent déjà passées sur votre compte.",
      },
    },
    bankRenew: {
      title: "Gardez votre banque synchronisée",
      body: {
        one: "Le consentement de votre banque se termine demain, le {date}. Renouvelez-le sur open-banking.io — cela prend une minute.",
        other:
          "Le consentement de votre banque se termine dans {count} jours, le {date}. Renouvelez-le sur open-banking.io — cela prend une minute.",
      },
      today:
        "Le consentement de votre banque se termine aujourd'hui. Renouvelez-le sur open-banking.io — cela prend une minute.",
      ended:
        "Le consentement de votre banque a pris fin. Renouvelez-le sur open-banking.io pour reprendre la synchronisation.",
    },
    bankExpired: {
      title: "Votre banque ne se synchronise plus",
      body: "Pluclair ne peut plus lire votre compte open-banking.io. Déposez un nouveau fichier d'identifiants pour remettre vos chiffres à jour.",
    },
    spending: {
      titleOne: "Nouvelle dépense\u00A0: {amount}",
      title: "{count} nouvelles dépenses\u00A0: {amount}",
      more: {
        one: "et {count} autre",
        other: "et {count} autres",
      },
      toSort: {
        one: "Une opération attend sa catégorie.",
        other: "{count} opérations attendent leur catégorie.",
      },
    },
    review: {
      title: "À vérifier",
      body: {
        one: "Une opération de votre banque attend sa catégorie.",
        other: "{count} opérations de votre banque attendent leur catégorie.",
      },
    },
    bankPaused: {
      title: "Synchronisation en pause",
      body: "open-banking.io a mis la synchronisation en pause, souvent faute de crédit. Rechargez le portefeuille pour reprendre.",
    },
  },

  fulfilment: {
    onTheDay: "le jour prévu",
    late: { one: "{count} jour de retard", other: "{count} jours de retard" },
    early: { one: "{count} jour d'avance", other: "{count} jours d'avance" },
    exact: "Au centime près, {when}",
    more: "{amount} de plus que prévu, {when}",
    bonus: "{amount} de plus que prévu, mis à part comme prime, {when}",
    bonusNote: "Prime",
    less: "{amount} de moins que prévu, {when}",
    askTitle: {
      one: "Est-ce bien arrivé\u00A0?",
      other: "Sont-ils bien arrivés\u00A0?",
    },
    thatsIt: "C'est ça",
    notIt: "Ce n'est pas ça",
    countsFor: "à compter pour {month}",
    countFor: "Compter pour {month}",
    confirmAll: "Tout confirmer",
    allConfirmed: {
      one: "{count} opération confirmée",
      other: "{count} opérations confirmées",
    },
    notThis: "Non, ce n'est pas {name}",
    done: "Terminé",
    purchaseTitle: {
      one: "Cet achat est-il passé\u00A0?",
      other: "Ces achats sont-ils passés\u00A0?",
    },
    purchaseWhy:
      "Votre banque ne voit pas les achats faits dans vos placements.",
    purchaseDue: "Prévu le {date}",
    purchaseYes: "C'est passé",
    purchaseNo: "Pas cette fois",
    purchaseLater: "Un autre jour",
    purchaseLaterWhich: "Passé quel jour\u00A0?",
    purchaseLaterOn: "Passé le {date}",
    state: {
      confirmed: "Confirmé",
      toConfirm: "À confirmer",
    },
    misses: {
      nothingAlike: "rien dans sa catégorie à rapprocher",
      otherCategory: "un mouvement de {amount} le {date} est classé dans {category}",
      waiting:
        "une ligne de {amount} du {date} attend sa catégorie dans «\u00A0À vérifier\u00A0»",
      refused:
        "vous avez dit que le mouvement le plus proche n'était pas le bon",
      notArrived: "le mouvement le plus proche n'a pas encore eu lieu",
      amountNear: "le plus proche était {amount}, trop loin de {expected}",
      amountNone: "aucun mouvement du bon montant",
      dateNear: {
        one: "le plus proche était à {count} jour de la date prévue, plus loin que les {window} jours où l'on cherche",
        other:
          "le plus proche était à {count} jours de la date prévue, plus loin que les {window} jours où l'on cherche",
      },
      dateNone: "aucun mouvement assez proche dans le temps",
    },
  },

  fallback: {
    trackingSuffix: "{name} · suivi",
    chartStart: "Départ",
    bankTransaction: "Opération bancaire",
    noValue: "—",
  },

  monthRead: {
    allowanceSpent: "Vous avez utilisé les {allowance} lectures de {month}.",
    coolingDown: "Une vient d'être écrite — réessayez dans {seconds} s.",
    inFlight: "Une lecture est déjà en cours d'écriture.",
    nothingToSay: "Il n'y a pas encore assez dans {month} pour en écrire.",
    untracked: "Les lectures mensuelles ne sont pas encore disponibles ici.",
    noAnswer: "Le rédacteur n'a pas répondu à l'instant.",
    unusable: "La réponse du rédacteur n'était pas utilisable.",
    writeFailed: "Impossible d'écrire la lecture pour le moment.",
    threwAway:
      "Le rédacteur a utilisé un chiffre que l'application ne lui avait pas donné, la lecture a donc été écartée. ({detail})",
    writtenInOtherLanguage: "Écrit en {language}.",
    refusal: {
      wrongShape: "Pas la forme demandée",
      unknownDatum: 'Il a cité "{id}", qui ne lui a jamais été envoyé',
      headlineHadFigure: "Le titre contenait un chiffre de son invention",
      headlineTooLong: "Le titre dépassait une ligne",
      everythingDropped: "Toutes les observations ont dû être écartées",
    },

    title: "La lecture",
    subtitleWeb:
      "Écrit par {model}, à partir des chiffres de cette page. Il ne voit pas vos comptes.",
    subtitleMobile:
      "Écrit par {model}, à partir des chiffres de cet écran. Il ne voit pas vos comptes.",
    empty: "Rien n'a encore été écrit sur {month}.",
    suggestionsHeading: "À regarder de plus près",
    writing: "Écriture…",
    noReadsLeft: "Plus de lecture pour {month}",
    noReadsLeftGeneric: "Plus de lecture ce mois-ci",
    writeAgain: "Réécrire avec {model} ({left} restantes)",
    writeOne: "Écrire avec {model} ({left} restantes)",
    writtenToast: "Écrit pour {month}",
    writeAgainLabel: "Réécrire la lecture avec {model}",
    writeLabel: "Écrire la lecture avec {model}",
    writtenBy: "Écrit par {model}.",
    writtenByUnknown: "Rédigé par un modèle d'IA que Pluclair ne propose plus.",
    standingMoved: {
      one: "Un chiffre sur lequel elle s'appuie a bougé depuis qu'elle a été écrite, {age}.",
      other:
        "{count} chiffres sur lesquels elle s'appuie ont bougé depuis qu'elle a été écrite, {age}.",
    },
    standingProvisional:
      "Écrit {age}, à partir des chiffres tels qu'ils étaient alors.",
    standingWritten: "Écrit {age}.",
  },

  categoryRead: {
    refusal: {
      claimHadFigure: "Elle a écrit un chiffre de son invention",
    },

    gone: "Cette catégorie n'est plus disponible.",

    writtenInOtherLanguage: "Écrit en {language}.",

    title: "La lecture",
    subtitle:
      "Écrit par {model}, à partir des chiffres de ce panneau. Il ne voit pas vos comptes.",
    empty: "Rien n'a encore été écrit sur cette catégorie.",
    writing: "Écriture…",
    noReadsLeft: "Plus de lecture ce mois-ci",
    writeAgain: "Réécrire avec {model} ({left} restantes)",
    writeOne: "Écrire avec {model} ({left} restantes)",
    writtenToast: "Écrit pour {category}",
    writtenBy: "Écrit par {model}.",
    writtenByUnknown: "Rédigé par un modèle d'IA que Pluclair ne propose plus.",
  },

  /** La transparence : de quoi les portefeuilles sont faits. */
  lookThrough: {
    title: "Composition",
    subtitle: "De quoi vos placements sont réellement faits",

    geography: "Où est l'argent",
    sectors: "Dans quoi il est",
    charges: "Ce que cela coûte",
    doublingUp: "Où vous faites doublon",
    wrappers: "Où les choses sont placées",

    sectorLabels: {
      energy: "Énergie",
      materials: "Matériaux",
      industrials: "Industrie",
      "consumer-discretionary": "Consommation non essentielle",
      "consumer-staples": "Consommation de base",
      "health-care": "Santé",
      financials: "Finance",
      "information-technology": "Technologies de l'information",
      "communication-services": "Services de communication",
      utilities: "Services aux collectivités",
      "real-estate": "Immobilier",
    },

    restCountries: {
      one: "1 autre pays",
      other: "{count} autres pays",
    },
    restSectors: {
      one: "1 autre secteur",
      other: "{count} autres secteurs",
    },
    showRest: "Les afficher",
    hideRest: "Les masquer",

    holdings: "Par classe d'actifs",
    holdingsNote:
      "Sur tout ce qui est investi, crypto et or compris. Les pays et les secteurs portent sur les fonds lus.",
    holdingKind: {
      equity: "Actions",
      bonds: "Obligations",
      commodity: "Or et matières premières",
      crypto: "Crypto",
      mixed: "Fonds mixtes",
      unknown: "Pas encore identifié",
    },

    costPerYear: "{amount} de frais par an",
    costAllIn: "({rate} tout compris)",

    countryShare: "{country}",
    franceShare: "France",
    europeShare: "Europe",
    usShare: "États-Unis",
    marketWeight: "Sa part dans le marché\u00A0: {weight}",
    timesMarket: "{factor}× sa part dans le marché",
    inLineWithMarket: "Conforme au marché",

    fundCharges: "Les frais propres aux fonds",
    envelopeFeeHint:
      "Sur le relevé annuel de votre contrat, en pourcentage — généralement 0,5 à 0,8. Ils s'ajoutent aux frais courants de chaque support.",
    envelopeFee: "Les frais du compte",
    chargesNote:
      "Ce sont les frais des fonds et du compte. Les commissions de votre courtier et les frais de transaction ne sont pas suivis.",
    allIn: "Tout compris",
    perYear: "{amount} par an",
    overYears: "{amount} sur {years} ans",
    noChargeRecorded: "Aucuns frais renseignés",

    sameIndex: "Les deux reproduisent le même indice, {index}",
    nestedIndex: "{outer} contient {inner}",
    sharedCompanies: "Partage {count} de ses plus grosses lignes avec {other}",
    overlapAtLeast: "Au moins {share} des mêmes sociétés",

    cannotSitHere: "{name} ne peut pas être détenu dans un {wallet}",
    couldSitIn: "Il pourrait aller dans un {wallets}",

    readCoverage: "{share} de ce que vous détenez a été lu",
    notRead: "Pas encore lu",
    notReadBody:
      "{count} lignes n'ont pas été lues\u00A0: leur composition est donc inconnue, et non vide. Les parts ci-dessus sont calculées sur le reste.",
    readOne: "Lire celle-ci",
    readingOne: "Lecture…",
    readAll: "Lire le reste",
    lastRead: "Lu {when}",

    halt: {
      cooling: "La précédente se termine — réessayez dans un instant.",
      allowance: "Le quota de lectures de ce mois est épuisé.",
      notYours: "Cet instrument ne fait plus partie de vos positions.",
      noReader: "Aucun lecteur n'est configuré.",
      notSetUp:
        "Les lectures d'instruments ne sont pas encore en place (migration 032).",
      noSearch:
        "{model} ne peut pas chercher sur le web avec cette formule\u00A0: rien ne peut être consulté.",
      providerDown: "{model} n'a pas répondu à l'instant.",
      nothingFound: "Rien de publié n'a été trouvé pour {name}.",
      wrongInstrument: "Ce qui est revenu pour {name} concernait autre chose.",
      signedOut: "Vous avez été déconnecté.",
    },

    /** Comment s'est terminé un parcours de la file, une fois arrivé au bout. */
    readRest: {
      allRead: {
        one: "Un instrument lu.",
        other: "{count} instruments lus.",
      },
      someSkipped: {
        one: "{read} lu. Un n'a pas pu être lu et reste en l'état.",
        other:
          "{read} lus. {count} n'ont pas pu être lus et restent en l'état.",
      },
      noneRead: {
        one: "Un instrument n'a pas pu être lu.",
        other: "Aucun des {count} instruments n'a pu être lu.",
      },
    },

    caveats: {
      notCovered: "Ce que ces parts ne couvrent pas",
      unresolvableHeading: "Rien à consulter",
      noIsin: "Pas encore identifié",
      noIsinBody:
        "{count} de vos lignes n'ont pas d'ISIN\u00A0: il n'y a donc rien à rechercher. Ouvrez chacune depuis Positions et choisissez son instrument dans la recherche — c'est ce qui enregistre l'ISIN.",
      goToPositions: "Ouvrir Positions",
      neverRead: "Pas encore lu",
      neverReadBody:
        "{count} instruments ont un ISIN mais n'ont pas été lus. Lire un instrument va chercher ce qu'il contient — ses frais, ses pays, ses secteurs.",
      readNothingUseful: "Lu, mais incomplet",
      readNothingUsefulBody:
        "{count} lectures ont trouvé des frais mais aucun pays ni secteur, sans que le document d'information en dise la raison. Relancer la lecture peut en trouver davantage.",
      needsAReading:
        "Lisez d'abord au moins un instrument — il n'y a encore rien à passer en revue.",
      unclassified:
        "{share} de votre encours investi n'est pas couvert par les parts de cette page. Toutes les parts ici sont calculées sur la partie qui l'est.",
      overlapIsAFloor:
        "Le chevauchement est un plancher, pas une mesure. Seules les plus grosses lignes publiées de chaque fonds ont été comparées\u00A0: deux fonds présentés comme partageant peu peuvent en réalité être largement les mêmes sociétés — l'indice suivi est le signal le plus fiable.",
      staleReadings:
        "{count} lectures ont plus de six mois. Elles servent quand même\u00A0: la composition de l'an dernier vaut mieux que rien.",
      noMarketValue:
        "Rien n'est détenu pour l'instant, il n'y a donc rien à examiner.",
      partialAxis:
        "Ces chiffres couvrent {coverage} de ce qui a été lu — une fiche ne publie pas toujours la répartition complète. Les parts sont celles publiées, pas une part de ce qui a été trouvé\u00A0: elles ne totalisent donc pas l'ensemble.",
      unresolvable: {
        one: "L'or et les cryptos n'ont ni pays ni secteur — non pas non publiés\u00A0: aucun. C'est détenu, et compté dans le total ci-dessus, mais les parts de cette page ne peuvent pas le décrire.",
        other:
          "L'or et les cryptos n'ont ni pays ni secteur — non pas non publiés\u00A0: aucun. C'est détenu, et compté dans le total ci-dessus, mais les parts de cette page ne peuvent pas le décrire.",
      },
      geographyIsNotCurrency:
        "La géographie désigne ici où sont les sociétés, pas la devise dans laquelle vous êtes payé. Un fonds peut détenir des sociétés américaines et être libellé en euro.",
    },
  },

  /** Le compte IA de l'utilisateur, connecté par OpenRouter. */
  aiAccount: {
    writeOne: "Écrire avec {model}",
    writeAgain: "Réécrire avec {model}",
    connectFirst:
      "Connectez votre compte IA pour les lectures et les questions.",
    ctaTitle: "Branchez votre IA",
    ctaBody:
      "Les lectures et les questions sont écrites par le modèle de votre choix, sur votre propre compte OpenRouter. Pluclair n'en fournit pas.",
    ctaButton: "Connecter mon compte IA",
    step1Title: "Un compte OpenRouter",
    step1Body:
      "Gratuit à créer, au moment de connecter\u00A0: OpenRouter ouvre sa page, puis vous ramène ici.",
    step2Title: "Quelques euros de crédit",
    step2Body:
      "Ajoutés sur openrouter.ai. Une lecture ou une question coûte quelques centimes, payés à OpenRouter.",
    step3Title: "Le modèle de votre choix",
    step3Body:
      "Mistral, ChatGPT ou Claude — à changer quand vous voulez, dans le Profil.",
    unavailable:
      "La connexion d'un compte IA n'est pas disponible pour le moment.",
    notEnabled: "La connexion d'un compte IA n'est pas encore ouverte.",
    /** Le Profil : la section « Compte IA ». */
    section: "Compte IA",
    footer:
      "Les lectures écrites — votre mois, une catégorie, vos placements — et les réponses à vos questions sont rédigées sur votre propre compte IA, avec le modèle de votre choix.",
    footerConnected:
      "Pluclair garde la clé chiffrée et ne s'en sert que pour vos lectures. Le solde de votre compte se consulte sur openrouter.ai.",
    connect: "Connecter un compte IA",
    connectHint: "Avec OpenRouter, en une fois",
    consentWhat:
      "Les lectures écrites — votre mois, une catégorie, vos placements, un fonds — et les réponses à vos questions seront rédigées par le modèle que vous choisissez, sur votre compte OpenRouter, et facturées sur vos crédits.",
    consentSent:
      "Pour chaque lecture, Pluclair envoie les chiffres de la page concernée : totaux, noms de catégories, lignes de vos placements. Jamais votre nom, votre e-mail, vos opérations une à une ni vos identifiants bancaires.",
    consentWhere:
      "OpenRouter les transmet au fournisseur du modèle (Mistral, OpenAI ou Anthropic), le plus souvent aux États-Unis. Vous pouvez déconnecter ce compte à tout moment, ici ou depuis OpenRouter.",
    continue: "Continuer vers OpenRouter",
    continuing: "Ouverture d'OpenRouter…",
    model: "Modèle",
    modelChosen: "Les prochaines lectures seront écrites avec {model}.",
    credit: "Dépensé ce mois-ci",
    creditLeft: "Reste {left} sur la limite de {limit} de cette clé",
    creditNoLimit: "Aucune limite sur cette clé",
    creditUnknown: "OpenRouter ne répond pas pour le moment",
    keyRefused: "Clé refusée",
    keyRefusedHint:
      "OpenRouter ne reconnaît plus cette clé : reconnectez le compte.",
    disconnect: "Déconnecter",
    disconnectBlurb:
      "Pluclair oubliera la clé, et vos lectures ne seront plus écrites. La clé « Pluclair » reste dans votre compte OpenRouter jusqu'à ce que vous l'y supprimiez.",
    disconnected: "Compte IA déconnecté.",
    connected: "Compte IA connecté.",
    refused: "OpenRouter n'a pas accordé l'accès. Rien n'a été enregistré.",
    expired: "La connexion a pris trop de temps. Recommencez.",
    /** L'étape de l'onboarding qui présente le compte IA. */
    welcomeTitle: "Des lectures écrites par l'IA de votre choix",
    welcomeBody:
      "Pluclair peut commenter votre mois, vos catégories et vos placements en quelques phrases. Ces lectures sont écrites par un modèle d'IA, sur votre propre compte.",
    welcomeHow:
      "Un compte OpenRouter vous donne accès à Mistral, ChatGPT et Claude, en une seule connexion.",
    welcomeCost:
      "Chaque lecture est facturée sur vos crédits OpenRouter, quelques centimes au plus.",
    welcomeConnect: "Connecter avec OpenRouter",
    welcomeLater: "Vous pourrez aussi le faire plus tard, depuis le Profil.",
  },

  /** La revue des portefeuilles : ce qu'un modèle tire de la transparence. */
  walletRead: {
    review: "Passer en revue avec {model}",
    reviewing: "Lecture…",
    reviewHint:
      "Lit les chiffres de cette page et dit ce qu'il en pense. {remaining} restantes ce mois-ci.",
    writtenBy: "Écrit par {model}.",
    writtenByUnknown: "Rédigé par un modèle d'IA que Pluclair ne propose plus.",
    readAt: "Lu {when}",
    stale: "Vos positions ont bougé depuis cette lecture",
    writtenInOtherLanguage: "Rédigé en {language}.",
    empty: "Rien n'a encore été lu.",
    emptyBody:
      "Les chiffres ci-dessus se suffisent à eux-mêmes. Une revue ajoute ce qu'on peut en tirer.",

    allowanceSpent: "Vous avez utilisé vos {allowance} revues du mois.",
    coolingDown: "Une vient d'être écrite — réessayez dans {seconds} s.",
    inFlight: "Une revue est déjà en cours d'écriture.",
    nothingToSay:
      "Trop peu a été lu pour dire quoi que ce soit de l'ensemble de vos placements.",
    unchanged: "Rien n'a bougé depuis la dernière revue.",
    untracked: "Les revues de placements ne sont pas encore disponibles ici.",
    noAnswer: "Le rédacteur n'a pas répondu à l'instant.",
    threwAway: "La réponse du rédacteur a été écartée. ({detail})",

    refusal: {
      wrongShape: "Pas la forme demandée",
      unknownDatum:
        "Elle citait «\u00A0{id}\u00A0», qui n'a jamais été transmis",
      unknownInstrument:
        "Elle proposait «\u00A0{isin}\u00A0», qui n'est pas un instrument connu de Pluclair",
      headlineHadFigure: "Le titre contenait un chiffre de son cru",
      everythingDropped: "Toutes les observations ont dû être écartées",
    },

    footing: {
      notAdvice:
        "Ce sont des informations sur vos propres avoirs, pas un conseil en investissement. Chaque chiffre est le calcul de Pluclair.",
      partiallyRead:
        "Certaines lignes n'ont pas été lues\u00A0: ceci porte donc sur la partie de vos placements que Pluclair peut voir.",
    },
  },

  cards: {
    heading: "Vos cartes",
    body: "Une carte à débit différé est débitée une fois par mois\u00A0: chaque paiement compte le jour où vous payez, et l'argent quitte votre compte le jour du débit.",
    name: "Carte ••{last4}",
    question: "Débit immédiat ou différé\u00A0?",
    immediate: "Débit immédiat",
    deferred: "Débit différé",
    debitDay: "Débitée le",
    lastDay: "Dernier jour du mois",
    day: "Le {day}",
    deferredOn: "Débit différé, le {day}",
    deferredLast: "Débit différé, en fin de mois",
    change: "Changer",
    debitCharge: "Débit carte",
    bearingLine: {
      one: "Une carte attend que vous disiez comment elle est débitée.",
      other: "{count} cartes attendent que vous disiez comment elles sont débitées.",
    },
    bearingCta: "Répondre",
  },

  bankAccounts: {
    heading: "Vos comptes",
    body: "Courant\u00A0: ses opérations arrivent dans votre journal et son solde est votre argent pour dépenser. Épargne\u00A0: son solde est celui d'un livret sur Placements. Ne pas suivre\u00A0: rien n'en est importé.",
    roleGroup: "Ce qu'est {account}",
    roleSpending: "Courant",
    roleJoint: "Commun",
    roleSavings: "Épargne",
    roleIgnored: "Ne pas suivre",
    roleCard: "Carte différée",
    cardHint:
      "Ses paiements arrivent dans votre journal à leur date, et quittent votre compte le jour du débit.",
    livretLabel: "Son livret",
    livretPanel: "Quel livret est-ce\u00A0?",
    livretTaken: {
      one: "{names} lit déjà un autre compte\u00A0: choisissez un autre livret pour celui-ci.",
      other:
        "{names} lisent déjà d'autres comptes\u00A0: choisissez d'autres livrets pour ceux-ci.",
    },
    ignoredBilled: "open-banking.io le facture tant qu'il y est connecté.",
    jointHint:
      "Ses opérations et son solde vont dans «\u00A0{space}\u00A0», pour vous deux.",
    otherBank: "Autre banque",
    consentUntil: "Partagé jusqu'au {date}",
    consentSoon: "À renouveler avant le {date}",
    consentEnded:
      "Consentement terminé\u00A0: à renouveler sur open-banking.io",
    newTitle: {
      one: "Un nouveau compte trouvé",
      other: "{count} nouveaux comptes trouvés",
    },
    newBody:
      "Dites ce qu'est chacun\u00A0: Pluclair n'en importe rien avant. Le plus probable est déjà choisi.",
    confirm: "C'est bon",
    confirmed: "Vos comptes sont classés.",
    bearingLine: {
      one: "Un nouveau compte attend que vous disiez ce qu'il est.",
      other:
        "{count} nouveaux comptes attendent que vous disiez ce qu'ils sont.",
    },
    bearingCta: { one: "Le classer", other: "Les classer" },
    addBank: "Ajouter une banque",
    addLead:
      "Votre fichier d'identifiants lit toutes les banques de votre compte open-banking.io\u00A0: inutile d'en déposer un autre.",
    addStep1Title: "Connectez-la sur open-banking.io",
    addStep1Body:
      "Avec l'identification de votre banque, comme la première. Environ 1\u00A0€ par mois par compte en plus, payé à open-banking.io.",
    addStep2Title: "Revenez ici",
    addStep2Body:
      "Pluclair la trouve tout seul et vous demande ce qu'est chaque compte.",
    addCheck: "Vérifier maintenant",
    addLooking: "Recherche de vos comptes…",
    addNothing:
      "Rien de nouveau pour l'instant. Une fois la banque connectée sur open-banking.io, elle apparaît ici.",
    addFound: {
      one: "Un nouveau compte trouvé.",
      other: "{count} nouveaux comptes trouvés.",
    },
  },

  bankConnect: {
    sheetTitle: "Connecter votre banque",
    stepOf: "Étape {step} sur {total}",
    done: "C'est fait",
    previous: "Précédent",
    trapTitle: "Le bon fichier",
    trapRight: "La fenêtre de votre clé API",
    trapRightNote: "Celui-ci",
    trapWrong: "La carte «\u00A0Clé de chiffrement\u00A0»",
    trapWrongNote: "Même nom, sans clé API\u00A0: pas celui-ci",
    trapFile: "credentials.json",
    sheetLead:
      "Vos opérations et votre vrai solde viennent directement de votre banque à chaque actualisation. Vous le mettez en place une fois, avec votre propre compte open-banking.io.",
    step1Title: "Créez votre compte open-banking.io",
    step1Body:
      "Inscrivez-vous avec votre e-mail et une phrase secrète, puis approvisionnez son portefeuille (10 ou 20\u00A0€). Environ 3\u00A0€ par mois pour un compte bancaire et 1\u00A0€ par compte supplémentaire — payés à eux, pas à Pluclair.",
    step2Title: "Connectez-y votre banque",
    step2Body:
      "Avec l'identification de votre banque. Pluclair ne voit jamais votre mot de passe bancaire.",
    step3Title: "Téléchargez votre fichier d'identifiants",
    step3Body:
      "Sur la page Développeurs, créez une clé API et choisissez «\u00A0Télécharger credentials.json\u00A0» dans la fenêtre qui l'affiche — elle ne s'affiche qu'une fois.",
    step4Title: "Déposez-le ici",
    step4Body:
      "Pluclair le vérifie, puis importe votre historique. Ce qu'il ne sait pas classer seul vous attend dans une courte revue.",
    factReadOnly: "Lecture seule\u00A0: rien ici ne peut déplacer d'argent.",
    factKey:
      "Pluclair conserve votre fichier d'identifiants chiffré, hors de portée de toute application, et le supprime dès que vous vous déconnectez.",
    factConsent:
      "Le consentement de votre banque dure environ 180 jours. Vous le renouvelez sur open-banking.io, et vous êtes prévenu avant la fin.",
    factHistory:
      "Les mois passés sont complétés depuis votre banque, leurs totaux peuvent donc changer.",
    notRegulated:
      "Pluclair n'est pas un prestataire de services de paiement\u00A0: le service réglementé d'information sur les comptes est fourni par Enable Banking Oy, via votre compte open-banking.io.",
    privacyLink: "Comment vos données bancaires sont traitées",
    consentLabel:
      "J'autorise Pluclair à utiliser mon fichier d'identifiants pour lire les comptes et les opérations de mon compte open-banking.io — des données que ma banque fournit via Enable Banking Oy, prestataire agréé de services d'information sur les comptes — afin de tenir mon budget. Ces opérations peuvent révéler des informations sensibles (santé, convictions, appartenance syndicale…), et j'accepte expressément qu'elles soient traitées dans ce seul but. Pluclair ne sollicite ma banque que lorsque je demande une actualisation. Je peux retirer ce consentement à tout moment en déconnectant ma banque.",
    consentRequired: "Cochez d'abord la case de consentement.",
    consentMissingTitle: "Confirmez votre consentement",
    consentMissingBody:
      "Pluclair enregistre désormais ce consentement avant de lire des données bancaires. Merci de le confirmer pour votre connexion.",
    consentConfirm: "J'accepte",
    openSite: "Ouvrir open-banking.io",
    dropTitle: "Déposez credentials.json ici",
    dropHint:
      "Peu importe son nom — le fichier téléchargé peut comporter une date.",
    chooseFile: "Choisir le fichier",
    checking: "Vérification de votre fichier…",
    fileTooLarge:
      "Ce fichier est trop gros pour être un fichier d'identifiants.",
    fileNotCredentials:
      "Ce n'est pas un fichier d'identifiants open-banking.io. Téléchargez à nouveau credentials.json et déposez celui-là.",
    fileMissingApiKey:
      "Ce fichier contient votre clé de chiffrement, mais pas de clé API\u00A0: c'est l'export de la carte «\u00A0Clé de chiffrement\u00A0». Sur la page Développeurs, créez une clé API et choisissez «\u00A0Télécharger credentials.json\u00A0» dans la fenêtre qui l'affiche.",
    fileWrongService:
      "Ce fichier d'identifiants est destiné à un autre service qu'open-banking.io.",
    fileRejected:
      "open-banking.io n'a pas accepté la clé de ce fichier — elle a peut-être été supprimée. Créez une nouvelle clé API et téléchargez à nouveau le fichier.",
    fileKeyMismatch:
      "La clé privée de ce fichier n'ouvre pas vos données. Téléchargez à nouveau credentials.json.",
    openBankingUnreachable:
      "open-banking.io n'a pas pu être joint, votre fichier n'a donc pas été enregistré. Réessayez dans un instant.",
    saveFailed: "Votre fichier n'a pas pu être enregistré. Réessayez.",
    connectedPaused:
      "Votre fichier fonctionne, mais open-banking.io a mis la synchronisation en pause jusqu'à ce que son portefeuille soit approvisionné.",
    noAccountsYet:
      "Votre fichier fonctionne, mais aucune banque n'est encore connectée sur open-banking.io. Connectez-en une là-bas, puis revenez ici.",
    checkAgain: "Vérifier à nouveau",
    unavailable: "La connexion bancaire n'est pas encore disponible ici.",
    unreachable:
      "Impossible de joindre Pluclair pour l'instant. Réessayez dans un moment.",
    notConnected: "Aucune banque n'est connectée.",
    priceNote: "Environ 3\u00A0€ par mois, payés à open-banking.io.",
    connected: "Votre banque est connectée.",
    importTitle: "Import de votre historique",
    importBody:
      "Gardez cette page ouverte. Si vous la quittez, l'import reprend là où il s'est arrêté la prochaine fois.",
    importAccountDone: { one: "{count} ligne", other: "{count} lignes" },
    importDone: "Votre historique est là.",
    reviewCta: { one: "Revoir {count} ligne", other: "Revoir {count} lignes" },
    toBearing: "Voir votre solde",
    statusConnected: "Synchronisation active",
    lastSynced: "Dernière synchronisation {when}",
    neverSynced: "Pas encore synchronisé",
    sourceOwner: "Connectée avec les identifiants propres à ce déploiement.",
    ownerUpload:
      "Déposez votre fichier d'identifiants pour rattacher cette connexion à votre compte plutôt qu'aux réglages de ce déploiement.",
    ownerUploadCta: "Déposer le fichier",
    consentUntilAt: "Le consentement chez {bank} court jusqu'au {date}.",
    consentSoonAt:
      "Le consentement chez {bank} se termine le {date}. Renouvelez-le sur open-banking.io pour continuer la synchronisation.",
    consentUntil: "Le consentement de votre banque court jusqu'au {date}.",
    consentSoon:
      "Le consentement de votre banque se termine le {date}. Renouvelez-le sur open-banking.io pour continuer la synchronisation.",
    consentEnded:
      "Le consentement de votre banque a pris fin. Renouvelez-le sur open-banking.io pour reprendre la synchronisation.",
    details: "Détails",
    renew: "Renouveler",
    expiredTitle: "Pluclair ne peut plus lire votre compte",
    expiredBody:
      "open-banking.io n'accepte plus votre fichier d'identifiants — en général parce que sa clé API a été supprimée. Créez une nouvelle clé, téléchargez à nouveau le fichier et déposez-le ici. Tout ce qui a déjà été importé reste.",
    reconnect: "Déposer un nouveau fichier",
    replaceFile: "Remplacer le fichier d'identifiants",
    pausedTitle: "La synchronisation est en pause",
    pausedBody:
      "open-banking.io l'a mise en pause jusqu'à ce que son portefeuille soit approvisionné.",
    errorTitle: "Votre banque n'a pas pu être jointe",
    errorBody: "Nouvel essai à la prochaine synchronisation.",
    disconnect: "Déconnecter",
    disconnectTitle: "Déconnecter votre banque\u00A0?",
    disconnectBody:
      "La synchronisation s'arrête et votre fichier d'identifiants est supprimé de Pluclair.",
    disconnectApiKey:
      "Supprimez ensuite sa clé API sur open-banking.io, et fermez votre compte là-bas si vous n'en avez plus besoin.",
    keepImported: "Garder les opérations importées",
    keepImportedHint: "Votre journal reste tel quel.",
    deleteImported: "Les supprimer aussi",
    deleteImportedHint:
      "Seulement ce que la banque a ajouté. Ce que vous avez saisi reste.",
    confirmDisconnect: "Déconnecter",
    disconnected: "Votre banque est déconnectée.",
    notConnectedBody:
      "Voyez votre vrai solde, laissez les lignes arriver toutes seules et le bilan de vos mois se faire de lui-même.",
    unlockBalance:
      "Votre vrai solde, lu depuis votre banque à chaque actualisation",
    unlockEntries:
      "Des lignes qui arrivent et se classent d'après votre propre historique",
    unlockArrived: "Des opérations récurrentes confirmées à leur arrivée",
    unlockClose: "Des bilans de mois qui se font d'eux-mêmes le jour du relevé",
    profileLink: "Connexion bancaire",
    inviteBearing:
      "Voyez votre vrai solde, lu depuis votre banque à chaque actualisation.",
    inviteWelcome: "Laissez votre banque remplir tout cela pour vous.",
    inviteLedger:
      "Arrêtez de tout saisir\u00A0: connectez votre banque et les lignes arrivent toutes seules.",
    invitePlan:
      "Votre solde est lu pour vous, et le bilan des mois se fait de lui-même.",
    dismissInvite: "Ne plus afficher",
  },

  notifyAsk: {
    question:
      "Recevoir le récap du lundi et une alerte avant un découvert\u00A0?",
    enable: "Activer",
  },
  setup: {
    later: "Plus tard",
    withoutBank: "Sans banque",
    balance: {
      title: "Combien avez-vous sur votre compte aujourd'hui\u00A0?",
      body: "Le montant qu'affiche votre banque. Pluclair part de là pour vous dire ce qu'il vous reste jusqu'à votre prochain salaire.",
      save: "Enregistrer",
    },
    salary: {
      title: "Votre salaire",
      body: "Son montant et son jour\u00A0: c'est jusque-là que Pluclair compte ce qu'il vous reste.",
      action: "Ajouter mon salaire",
    },
    charges: {
      title: "Vos charges fixes",
      body: "Loyer, électricité, box, téléphone… Elles s'ajoutent toutes seules chaque mois.",
      action: "Ajouter mes charges",
    },
    close: {
      title: "Votre premier bilan, le {date}",
      body: "Ce jour-là, notez le solde de votre compte\u00A0: Pluclair le compare à ce que vous avez noté et retrouve ce qui a filé.",
    },
  },
  yearReview: {
    tapToStart: "Touchez pour commencer",
    keptTitle: "Ce que l'année a gardé",
    closesTitle: "Vos bilans de mois",
    categoryTitle: "Ce qui a le plus bougé",
    milestonesTitle: "Les paliers franchis",
    shareTitle: "Votre année, à partager",
    rateOfIncome: "de vos revenus",
    replay: "Revoir",
    close: "Fermer",
    pause: "Mettre en pause",
    play: "Reprendre",
    next: "Suivant",
    previous: "Précédent",
    slideOf: "{step} sur {total}",
    title: "Votre année {year}",
    lead: "L'année passée en quelques chiffres, tous tirés de vos comptes.",
    keptCaption: "gardés en {year}",
    keptRate: "soit {rate} de vos revenus",
    keptFromCloses: "D'après vos bilans de mois.",
    keptFromRecorded:
      "Vos revenus moins vos dépenses notées\u00A0: sans bilan, rien ne le vérifie.",
    closesCaption: { one: "mois bilancé", other: "mois bilancés" },
    bestRun: {
      one: "Série la plus longue\u00A0: {count} mois",
      other: "Série la plus longue\u00A0: {count} mois",
    },
    categoryChangeCaption: "{name}, par rapport à {previous}",
    categoryShareCaption: "{name}, de vos dépenses",
    milestonesCaption: { one: "palier franchi", other: "paliers franchis" },
    share: "Partager",
    shareHint:
      "L'image ne montre aucun montant\u00A0: des pourcentages et des nombres.",
    download: "Télécharger l'image",
    ready: "Votre année {year} est prête",
    readyBody: "Ce que l'année a gardé, vos bilans, ce qui a le plus bougé.",
    open: "Voir",
    seen: "Vu",
    nothing:
      "Rien à raconter pour {year}\u00A0: aucune opération ni aucun bilan.",
    imageTitle: "Mon année {year}",
    imageKeptCaption: "de mes revenus gardés",
    imageCategoryChangeCaption: "{name}, par rapport à {previous}",
    imageCategoryShareCaption: "{name}, de mes dépenses",
    imageRunCaption: {
      one: "mois de série record",
      other: "mois de série record",
    },
  },
  /** Le widget Android de l'écran d'accueil : « Il vous reste » et deux accès. */
  widget: {
    add: "Ajouter une dépense",
  },
  leftToSpend: {
    title: "Il vous reste",
    missing: "Il vous manque",
    untilPayDay: "jusqu'au {date}",
    untilMonthEnd: "jusqu'à la fin du mois",
    byPayDay: "d'ici le {date}",
    byMonthEnd: "d'ici la fin du mois",
    perDay: "soit {amount} par jour",
    card: "dont {amount} de carte, débités le {date}",
  },
  bearingMonth: {
    onAccount: "Sur votre compte",
    expectedEnd: "Prévu en fin de mois",
    startedWith: "Au début du mois",
    endedWith: "À la fin du mois",
    expectedStart: "Prévu au début du mois",
    netSoFar: "Ce mois-ci à ce jour",
    netByEnd: "D'ici la fin du mois",
    netMonth: "Ce mois-ci",
    netCaption: "Ce qui est entré, moins ce qui est sorti.",
    byAccount: "Par compte",
    byAccountEnd: "Par compte, à la fin du mois",
    fromBank: "Aujourd'hui, d'après votre banque",
    fromClose: "D'après votre dernier bilan, plus ce que vous avez noté depuis",
    fromReading:
      "D'après le solde que vous avez saisi, plus ce que vous avez noté depuis",
    plannedOnly:
      "Vos opérations récurrentes seulement — les dépenses du quotidien n'y sont pas",
    fromToday: "{amount} par rapport à aujourd'hui",
    lowestAhead: "Point le plus bas à venir\u00A0: {amount} le {date}",
    lowest: "Point le plus bas\u00A0: {amount} le {date}",
    toComeIn: "{amount} encore à recevoir",
    toGoOut: "{amount} encore à sortir",
    chartLabel: "Solde au fil de {month}",
    netChartLabel: "Net au fil de {month}",
    moreOutflows: {
      one: "+{count} autre",
      other: "+{count} autres",
    },
    recorded: "Enregistré",
    spent: "Dépensé",
    spentLessSoFar: "{amount} de moins qu'en {month} à ce stade",
    spentMoreSoFar: "{amount} de plus qu'en {month} à ce stade",
    spentLess: "{amount} de moins qu'en {month}",
    spentMore: "{amount} de plus qu'en {month}",
    spentSame: "Comme en {month}",
    stillToCome: "Encore à venir",
    plannedThisMonth: "Prévu ce mois-ci",
    nothingToCome: "Plus rien de prévu ce mois-ci.",
    moreToCome: { one: "+{count} autre", other: "+{count} autres" },
    seeInLedger: "Voir dans le Journal",
    whereItWent: "Où c'est parti",
    everythingElse: "Tout le reste",
    run: { one: "{count} mois d'affilée", other: "{count} mois d'affilée" },
    runBody: "Bilans d'affilée sous votre marge.",
    bestRun: "Record\u00A0: {count}",
    noRunYet:
      "Faites le bilan d'un mois sous votre marge pour lancer une série.",
    invested: "Valeur de vos placements",
    trust: {
      title: "Fiabilité du mois",
      typedByHand: "Noté à la main, sans relevé",
      noLines: "Aucune ligne de la banque ce mois-ci",
      coveredUntil: "Relevé jusqu'au {date}",
      chargesArrived: {
        one: "{count} opération récurrente passée",
        other: "{count} opérations récurrentes passées",
      },
      chargesAwaited: {
        one: "{count} opération récurrente encore attendue",
        other: "{count} opérations récurrentes encore attendues",
      },
      inboxPending: {
        one: "{count} opération à vérifier",
        other: "{count} opérations à vérifier",
      },
      inboxClear: "Tout est rangé",
      closed: "Bilan fait : {amount} non notés",
      closedClear: "Bilan fait, rien de non noté",
      closedBaseline: "Solde de départ saisi",
      closeDue: "Bilan le {date}",
      closeReady: "Bilan à faire",
      notClosed: "Pas de bilan",
    },
  },

  bearing: {
    panel: {
      cashAccountsLapsed: "Le consentement a expiré — rien ne peut en être lu",
    },
    spine: {
      moreWaiting: {
        one: "+{count} en attente",
        other: "+{count} en attente",
      },
    },
  },

  errorPage: {
    title: "Quelque chose s'est mal passé",
    appFailed: "L'application n'a pas pu démarrer",
    body: "Cette page n'a pas pu être chargée. Vos données sont intactes — réessayez, et si le problème persiste, déconnectez-vous puis reconnectez-vous.",
    tryAgain: "Réessayer",
    notFoundTitle: "Page introuvable",
    notFoundBody: "La page que vous cherchez n'existe pas ou a été déplacée.",
    goHome: "Retour à l'accueil",
  },

  refresh: {
    reloadEverything: "Tout recharger",
    askingBank: "Interrogation de votre banque…",
    lastChecked: "Actualiser — dernière vérification {age}",
    askBank: "Demander à votre banque s'il y a du nouveau",
    unreachable: "Impossible de joindre votre banque pour le moment.",
    coolingDown:
      "Votre banque vient d'être interrogée — réessayez dans {seconds}\u00A0s.",
    allowanceSpent:
      "Les {allowance} vérifications automatiques du jour sont épuisées. Actualiser vous-même fonctionne toujours.",
    nothingToPull: "Aucun compte connecté ne peut être lu pour le moment.",
    onlyWhenAsked:
      "Pluclair n'interroge votre banque que lorsque vous actualisez.",
    noBank: "Aucune banque n'est connectée à ce compte.",
    bankDidNotAnswer: "Votre banque n'a pas répondu pour le moment.",
    reloadedNoBank: "Rechargé — aucune banque n'est connectée.",
    reloadedRejected:
      "Rechargé — open-banking.io n'accepte plus votre fichier d'identifiants. Déposez-en un nouveau pour synchroniser à nouveau.",
    reloadedPaused:
      "Rechargé — open-banking.io a mis la synchronisation en pause jusqu'à ce que son portefeuille soit approvisionné.",
    reloadedUnreachable:
      "Rechargé — votre banque n'a pas pu être jointe. Un nouvel essai aura lieu plus tard.",
  },

  outbox: {
    waiting: {
      one: "{count} opération pas encore envoyée",
      other: "{count} opérations pas encore envoyées",
    },
    retry: "Réessayer",
  },

  picker: {
    choose: "Choisir",
    search: "Rechercher",
    searchCategories: "Rechercher une catégorie",
    chooseCategory: "Choisir une catégorie",
    kindOfCategory: "Type de catégorie",
    noMatch: "Rien ne correspond à «\u00A0{query}\u00A0».",
  },

  errors: {
    emailNotConfirmed:
      "Confirmez d'abord votre adresse\u00A0: ouvrez le lien reçu par e-mail.",
    tooManyAttempts: "Trop d'essais. Attendez quelques minutes et réessayez.",
    signInFailed: "La connexion n'a pas fonctionné. Réessayez.",
    accountExists: "Un compte existe déjà avec cette adresse. Connectez-vous.",
    signUpClosed: "Les inscriptions sont fermées pour l'instant.",
    signUpFailed:
      "L'inscription n'a pas abouti de notre côté. Réessayez dans quelques minutes, ou continuez avec Google.",
    resendTooSoon:
      "Un e-mail vient de partir. Attendez une minute avant d'en demander un autre.",
    resendFailed: "L'e-mail n'a pas pu repartir. Réessayez dans un instant.",
    alreadyThere: "C'est déjà enregistré.",
    stillInUse: "C'est encore utilisé ailleurs, donc rien n'a été supprimé.",
    notAllowed: "Vous n'avez pas accès à cet élément.",
    notFound: "Introuvable — il a peut-être déjà été supprimé.",
    offline: "Pas de connexion pour l'instant. Réessayez dans un moment.",
    couldNotSave: "L'enregistrement n'a pas fonctionné. Réessayez.",
    demoReadOnly:
      "La démo est en lecture seule : un exemple que tout le monde regarde. Créez votre compte pour y écrire.",
    amountPositive: "Le montant doit être positif",
    invalidDate: "Date invalide",
    nothingSelected: "Rien de sélectionné",
    tooManySelected: "Sélectionnez au plus 200 opérations à la fois",
    pickCategory: "Choisissez une catégorie",
    pickDay: "Choisissez un jour entre 1 et 28",
    pickRecurring: "Choisissez une opération récurrente",
    selectEtf: "Choisissez un ETF dans les résultats de recherche",
    endBeforeStart:
      "La date de fin doit être égale ou postérieure à la date de début",
    passwordTooShort: "Le mot de passe doit faire au moins 6 caractères",
    passwordsDiffer: "Les deux mots de passe ne sont pas identiques",
    invalidEmail: "Ce n'est pas une adresse e-mail",
    samePassword: "Le nouveau mot de passe doit être différent de l'ancien",
    passwordTooWeak:
      "Ce mot de passe est trop faible — choisissez-en un plus long ou moins courant",
    passwordNotSaved:
      "Le mot de passe n'a pas pu être enregistré. Demandez un nouveau lien et réessayez.",
    resetTooMany:
      "Trop de liens demandés. Attendez quelques minutes et réessayez.",
    resetNotSent: "Le lien n'a pas pu être envoyé. Réessayez dans un instant.",
    descriptionTooLong: "Le libellé doit faire 500 caractères ou moins",
    nameTooLong100: "Le nom doit faire 100 caractères ou moins",
    nameRequiredCustom: "Le nom est obligatoire pour une ligne personnalisée",
    shareCountRequired: "Le nombre de parts est obligatoire",
    advanceAboveTotal: "L'acompte doit être plus petit que le salaire entier",
    advanceSameDay: "L'acompte tombe un autre jour que le reste du salaire",
    invalidMonths: "Choisissez des mois entre janvier et décembre",
    followsPurchasesMonthly: "Un virement qui suit vos DCA est mensuel",
    followsPurchasesCategory:
      "Seul un virement vers le courtier peut suivre vos DCA",
    noDcaToFollow:
      "Aucun DCA le mois suivant\u00A0: indiquez un montant pour ce virement",
    capNotNegative: "Un budget ne peut pas être négatif",
    zeroOrMore: "Doit être 0 ou plus",
    positiveNumber:
      "Saisissez un nombre positif (virgule ou point pour les décimales)",
    chargeAsPercent: "Saisissez les frais en pourcentage, par exemple 0,20",
    chargeTooHigh:
      "Cela semble trop élevé — saisissez 0,20 pour 0,20\u00A0%, pas 20",
    notAnIsin: "Cela ne ressemble pas à un ISIN, par exemple IE00B4L5Y983",
    notABalance: "Cela ne ressemble pas à un solde",
    notACap: "Cela ne ressemble pas à un budget",
    undoGone: "Cette suppression ne peut plus être annulée.",
    invalidInput: "Saisie invalide",
    notAuthenticated: "Non authentifié",
    nameRequired: "Le nom est obligatoire",
    nameTooLong: "Le nom est trop long",
    areaRequired: "Indiquez la surface en m²",
    shareRange: "La part doit être comprise entre 0 et 100\u00A0%",
    roomsRange: "Le nombre de pièces va de 1 à 100",
    growthRange: "La hausse doit être comprise entre −20 et 20\u00A0% par an",
    rateRange: "Le taux doit être compris entre 0 et 20\u00A0%",
    insuranceRateRange:
      "Le taux d'assurance doit être compris entre 0 et 5\u00A0%",
    monthsRange: "La durée doit être comprise entre 1 et 600 mois",
    insuranceOneWay:
      "L'assurance est un montant par mois ou un taux, pas les deux",
    inFineNoDeferral: "Un prêt in fine n'a pas de différé",
    deferralMonthsRequired: "Indiquez combien de mois dure le différé",
    deferralTooLong: "Le différé doit laisser au moins une échéance à payer",
    // DELETE stays in English: it is a word the user has to type back
    // exactly, checked by `z.literal("DELETE")` in `../../validations/profile`,
    // so translating the prompt without translating the literal would lock
    // French readers out of their own account deletion.
    deleteConfirmation: "Tapez DELETE pour confirmer",
    targetsMustTotal100: "Les cibles doivent totaliser 100\u00A0%.",
  },
  actions: actionsFr,
  removal: removalFr,
  planPhone: planPhoneFr,
  mix: mixFr,
  planWeb: planWebFr,
  futurePlan: futurePlanFr,
  trajectory: trajectoryFr,
  accounts: accountsFr,
  placementsWeb: placementsWebFr,
  placementsPhone: placementsPhoneFr,
  moreScreens: moreScreensFr,
  formPickers: formPickersFr,
  reviewScreens: reviewScreensFr,
  planScreen: planScreenFr,
  homeScreen: homeScreenFr,
  property: propertyFr,
  space: spaceFr,
  ask: askFr,
  rules: rulesFr,
  palette: paletteFr,
  monthShare: monthShareFr,
  events: eventsFr,
  demo: demoFr,
  listener: listenerFr,
};
