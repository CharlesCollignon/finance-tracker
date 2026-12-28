import type { NouveautesCopy } from "./nouveautes-copy";

/**
 * « Nouveautés », en français — la langue où tout le monde arrive. Les
 * règles du fichier anglais, et des espaces insécables avant « : », « ? »
 * et « ! », comme sur le reste du site.
 */
export const nouveautesCopyFr: NouveautesCopy = {
  meta: {
    title: "Nouveautés",
    description:
      "Ce qui change dans Pluclair, semaine après semaine, sur le web et sur le téléphone.",
  },
  hero: {
    title: "Nouveautés",
    intro:
      "Pluclair bouge presque toutes les semaines, sur le web et sur le téléphone. Voici quoi, du plus récent au plus ancien. Tout ce qui est dans cette liste marche déjà.",
    updatedToday: "Mis à jour aujourd’hui",
    updatedYesterday: "Mis à jour hier",
    updatedDaysAgo: "Mis à jour il y a {days} jours",
    since: "nouveautés depuis le {date}",
  },
  pulse: {
    one: "nouveauté, semaine du {date}",
    many: "nouveautés, semaine du {date}",
  },
  filters: {
    label: "Afficher",
    all: "Tout",
    kinds: { new: "Nouveau", better: "Amélioré", fixed: "Corrigé" },
    platformsLabel: "Sur",
    platformsAll: "Partout",
    platforms: { web: "Web", phone: "Téléphone" },
  },
  fresh: {
    one: "1 nouveauté depuis votre dernière visite",
    many: "{count} nouveautés depuis votre dernière visite",
    badge: "Nouveau pour vous",
  },
  river: {
    label: "Les nouveautés, des plus récentes aux plus anciennes",
    empty: "Rien par ici pour l’instant. Essayez un autre choix.",
    rest: "Tout ce qui précède",
  },
  reactions: {
    label: "Réagir",
    love: "J’adore",
    useful: "Utile",
    finally: "Enfin !",
    want: "J’attends ça",
    signIn: "Il faut un compte pour réagir.",
    signInCta: "Se connecter",
    failed: "Ça n’est pas passé. Réessayez.",
  },
  entry: {
    where: { web: "web", phone: "téléphone", both: "web et téléphone" },
    featurePage: "Voir la page",
    copyLink: "Copier le lien de cette nouveauté",
    copied: "Lien copié",
  },
  soon: {
    heading: "Bientôt",
    intro:
      "On y travaille. Ce n’est pas encore ouvert, mais vous pouvez dire ce que vous attendez le plus.",
  },
  follow: {
    body: "Envie de voir comment c’est fait ? Les {commits} modifications du code se lisent ligne à ligne.",
    rss: "Flux RSS",
    source: "Le code, sur GitHub",
  },
};
