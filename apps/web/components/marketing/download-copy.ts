import type { Locale } from "@finance/core/i18n/locale";
import { downloadCopyFr } from "@/components/marketing/download-copy.fr";

/** The download page (`DownloadPage.tsx`), in French first. */
export const DOWNLOAD_HREF = "/telecharger";

/** Its iPhone section, for a link from elsewhere on the site. */
export const IPHONE_SECTION_ID = "iphone";
export const IPHONE_HREF = `${DOWNLOAD_HREF}#${IPHONE_SECTION_ID}`;

export interface DownloadCopy {
  meta: { title: string; description: string };
  hero: {
    titleLines: string[];
    body: string;
    download: string;
    web: string;
    openApp: string;
    /** `{version}`: the APK's, from its release. */
    version: string;
    free: string;
    /** After the file's facts, off an iPhone: to the iPhone section. */
    iphoneLink: string;
    /**
     * On an iPhone, in place of the APK's words: the button and the line
     * under it, for each way the iPhone has Pluclair (`iosApp`).
     */
    iphone: {
      body: string;
      homeScreen: { cta: string; facts: string };
      testFlight: { cta: string; facts: string };
      appStore: { cta: string; facts: string };
    };
  };
  /** The home-screen widget, on Android. `{date}`, `{amount}` a day. */
  widget: {
    heading: string;
    body: string;
    left: string;
    until: string;
    label: string;
  };
  /** Over the steps, and which phone they are for. */
  install: {
    heading: string;
    android: string;
    iphone: string;
    /** Installing the Android file; the iPhone's are under `iphone`. */
    steps: string[];
  };
  qr: { heading: string; body: string; label: string };
  iphone: {
    /** While there is no iPhone app to install. */
    homeScreenOnly: string;
    /** Once there is, above the home screen's steps. */
    orHomeScreen: string;
    testFlight: { heading: string; body: string; join: string };
    appStore: { heading: string; body: string; download: string };
    steps: string[];
    /** On the iPhone itself, under the first step. */
    open: string;
    qr: { heading: string; body: string; label: string };
    screen: {
      label: string;
      addToHomeScreen: string;
      appName: string;
      replay: string;
    };
  };
  latest: { heading: string; all: string };
  faq: { heading: string; items: { question: string; answer: string }[] };
  verify: { heading: string; body: string; releases: string };
}

const downloadCopy: DownloadCopy = {
  meta: {
    title: "Download Pluclair for Android and iPhone",
    description:
      "Pluclair on your phone, free: the Android app to download, the iPhone from Safari, how to install them, and what is new.",
  },
  hero: {
    titleLines: ["Pluclair,", "in your", "pocket"],
    body: "The same accounts, the same figures. Three pages you turn with a finger, and a coffee noted before it goes cold.",
    download: "Download for Android",
    web: "Start on the web",
    openApp: "Open on the web",
    version: "Version {version}",
    free: "Free, no store",
    iphoneLink: "On iPhone?",
    iphone: {
      body: "The same accounts, the same figures. Three pages you turn with a finger, full screen, from your iPhone’s home screen.",
      homeScreen: {
        cta: "Install on iPhone",
        facts: "Free, from Safari, in three steps",
      },
      testFlight: {
        cta: "Join the iPhone beta",
        facts: "Free, through TestFlight, Apple’s app for betas",
      },
      appStore: { cta: "Download on the App Store", facts: "Free" },
    },
  },
  widget: {
    heading: "Without opening the app",
    body: "On Android, what you have left sits on the home screen, between the weather and your photos. And with the + you note a spend while still in the queue.",
    left: "You have",
    until: "until {date}, {amount} a day",
    label: "The home-screen widget: you have {left} until {date}",
  },
  install: {
    heading: "Three steps to install it",
    android: "Android",
    iphone: "iPhone",
    steps: [
      "Open this page on your phone and download the file. That’s the app.",
      "Android asks whether your browser may install apps. Say yes, it won’t ask again.",
      "A warning mentions an unknown app? That’s normal outside the Play Store: choose “Install anyway”, and you’re done.",
    ],
  },
  qr: {
    heading: "On a computer?",
    body: "Point your Android phone’s camera at this code: the download starts on its own.",
    label: "QR code for the download",
  },
  iphone: {
    homeScreenOnly:
      "There is no iPhone app yet. Meanwhile, Pluclair sits very well on your home screen from Safari: it opens full screen, like an app, and its reminders can arrive as notifications.",
    orHomeScreen:
      "You would rather install nothing? Pluclair also goes on your home screen from Safari, and opens full screen, like an app.",
    testFlight: {
      heading: "The iPhone beta",
      body: "The iPhone app, before the App Store. Install TestFlight, Apple’s app for betas, then join Pluclair’s: the button opens the invitation.",
      join: "Join the beta",
    },
    appStore: {
      heading: "On the App Store",
      body: "Pluclair’s iPhone app, free.",
      download: "Download on the App Store",
    },
    steps: [
      "On your iPhone, open Pluclair in Safari and sign in, or create your account.",
      "Tap Share, the square with an arrow coming out of it (sometimes tucked under “⋯”), then “Add to Home Screen”.",
      "Tap “Add”, and that’s it. To get the reminders, turn notifications on in Profile.",
    ],
    open: "Open Pluclair",
    qr: {
      heading: "On a computer?",
      body: "Point your iPhone’s camera at this code: Pluclair opens in Safari.",
      label: "QR code to open Pluclair on iPhone",
    },
    screen: {
      label:
        "An iPhone home screen: the Share menu offers “Add to Home Screen”, and Pluclair’s icon settles there.",
      addToHomeScreen: "Add to Home Screen",
      appName: "Pluclair",
      replay: "Play again",
    },
  },
  latest: {
    heading: "New on the phone",
    all: "Everything that changes",
  },
  faq: {
    heading: "Before you install",
    items: [
      {
        question: "Why not the Play Store?",
        answer:
          "Because Pluclair is still in open beta. Handed out straight from here, each new version reaches you as soon as it is ready, with no store in between.",
      },
      {
        question: "What about updates?",
        answer:
          "When a new version is out, the app tells you. It installs over the old one, and you lose nothing: your data is on your account, not on the phone.",
      },
    ],
  },
  verify: {
    heading: "Check the file",
    body: "Pluclair’s code is public, and every version is published there with its file. If you like to check for yourself, here is its SHA-256 fingerprint:",
    releases: "See the versions on GitHub",
  },
};

export function downloadCopyFor(locale: Locale): DownloadCopy {
  return locale === "en" ? downloadCopy : downloadCopyFr;
}
