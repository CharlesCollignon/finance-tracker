import type { DownloadCopy } from "@/components/marketing/download-copy";

export const downloadCopyFr: DownloadCopy = {
  meta: {
    title: "Télécharger Pluclair pour Android et iPhone",
    description:
      "Pluclair sur votre téléphone, gratuit : l’app Android à télécharger, l’iPhone depuis Safari, comment les installer, et ce qui est nouveau.",
  },
  hero: {
    titleLines: ["Pluclair,", "dans votre", "poche"],
    body: "Les mêmes comptes, les mêmes chiffres. Trois pages qu’on tourne du doigt, et un café noté avant qu’il refroidisse.",
    download: "Télécharger pour Android",
    web: "Commencer sur le web",
    openApp: "Ouvrir sur le web",
    version: "Version {version}",
    free: "Gratuit, sans store",
    iphoneLink: "Sur iPhone ?",
    iphone: {
      body: "Les mêmes comptes, les mêmes chiffres. Trois pages qu’on tourne du doigt, en plein écran, depuis l’écran d’accueil de votre iPhone.",
      homeScreen: {
        cta: "Installer sur iPhone",
        facts: "Gratuit, depuis Safari, en trois gestes",
      },
      testFlight: {
        cta: "Rejoindre la bêta iPhone",
        facts: "Gratuit, avec TestFlight, l’app d’Apple pour les bêtas",
      },
      appStore: { cta: "Télécharger dans l’App Store", facts: "Gratuit" },
    },
  },
  widget: {
    heading: "Sans ouvrir l’application",
    body: "Sur Android, ce qu’il vous reste s’affiche sur l’écran d’accueil, entre la météo et vos photos. Et avec le +, vous notez une dépense en faisant encore la queue.",
    left: "Il vous reste",
    until: "jusqu’au {date}, soit {amount} par jour",
    label:
      "Le widget de l’écran d’accueil : il vous reste {left} jusqu’au {date}",
  },
  install: {
    heading: "Trois gestes pour l’installer",
    android: "Android",
    iphone: "iPhone",
    steps: [
      "Ouvrez cette page sur votre téléphone et téléchargez le fichier. C’est lui, l’application.",
      "Android demande si votre navigateur a le droit d’installer des applications. Dites oui, il ne le redemandera pas.",
      "Un avertissement parle d’une application inconnue ? C’est normal hors du Play Store : choisissez « Installer quand même », et c’est fini.",
    ],
  },
  qr: {
    heading: "Depuis un ordinateur ?",
    body: "Pointez l’appareil photo de votre téléphone Android sur ce code : le téléchargement part tout seul.",
    label: "QR code du téléchargement",
  },
  iphone: {
    homeScreenOnly:
      "Il n’y a pas encore d’app iPhone. En attendant, Pluclair se pose très bien sur votre écran d’accueil depuis Safari : il s’ouvre en plein écran, comme une app, et ses rappels peuvent arriver en notifications.",
    orHomeScreen:
      "Vous préférez ne rien installer ? Pluclair se met aussi sur l’écran d’accueil depuis Safari, et s’ouvre en plein écran, comme une app.",
    testFlight: {
      heading: "La bêta iPhone",
      body: "L’app iPhone, avant l’App Store. Installez TestFlight, l’app d’Apple pour les bêtas, puis rejoignez celle de Pluclair : le bouton ouvre l’invitation.",
      join: "Rejoindre la bêta",
    },
    appStore: {
      heading: "Dans l’App Store",
      body: "L’app iPhone de Pluclair, gratuite.",
      download: "Télécharger dans l’App Store",
    },
    steps: [
      "Sur votre iPhone, ouvrez Pluclair dans Safari et connectez-vous, ou créez votre compte.",
      "Touchez Partager, le carré d’où sort une flèche (parfois rangé sous « ⋯ »), puis « Sur l’écran d’accueil ».",
      "Touchez « Ajouter », et c’est fait. Pour recevoir les rappels, activez les notifications dans Profil.",
    ],
    open: "Ouvrir Pluclair",
    qr: {
      heading: "Depuis un ordinateur ?",
      body: "Pointez l’appareil photo de l’iPhone sur ce code : Pluclair s’ouvre dans Safari.",
      label: "QR code pour ouvrir Pluclair sur iPhone",
    },
    screen: {
      label:
        "Un écran d’accueil d’iPhone : le menu Partager propose « Sur l’écran d’accueil », et l’icône de Pluclair vient s’y poser.",
      addToHomeScreen: "Sur l’écran d’accueil",
      appName: "Pluclair",
      replay: "Revoir",
    },
  },
  latest: {
    heading: "Du neuf sur le téléphone",
    all: "Tout ce qui change",
  },
  faq: {
    heading: "Avant d’installer",
    items: [
      {
        question: "Pourquoi pas le Play Store ?",
        answer:
          "Parce que Pluclair est encore en bêta ouverte. En la donnant directement ici, chaque nouvelle version vous arrive dès qu’elle est prête, sans store au milieu.",
      },
      {
        question: "Et les mises à jour ?",
        answer:
          "Quand une nouvelle version sort, l’application vous prévient. Elle s’installe par-dessus l’ancienne, et vous ne perdez rien : vos données sont sur votre compte, pas dans le téléphone.",
      },
      {
        question: "Et sur iPhone ?",
        answer:
          "Il n’y a pas encore d’app, mais Pluclair s’ouvre dans Safari avec le même compte, et se met sur l’écran d’accueil en trois gestes.",
      },
    ],
  },
  verify: {
    heading: "Vérifier le fichier",
    body: "Le code de Pluclair est public, et chaque version y est publiée avec son fichier. Si vous aimez vérifier par vous-même, voici son empreinte SHA-256 :",
    releases: "Voir les versions sur GitHub",
  },
};
