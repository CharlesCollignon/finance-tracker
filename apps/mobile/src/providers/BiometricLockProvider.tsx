import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AppState, Modal } from "react-native";

import { LockScreen } from "@/components/auth/LockScreen";
import {
  getBiometricAvailability,
  loadBiometricUnlockEnabled,
  loadLeftUnlockedAt,
  promptBiometric,
  saveBiometricUnlockEnabled,
  saveLeftUnlockedAt,
} from "@/lib/biometrics";
import { useAuth } from "@/providers/AuthProvider";
import { useT } from "@/providers/LocaleProvider";
import { lockAsksAgain } from "@finance/core/app-lock";

interface BiometricLockContextValue {
  enabled: boolean;
  hardware: boolean;
  enrolled: boolean;
  ready: boolean;
  enable: () => Promise<{ error?: string }>;
  disable: () => Promise<void>;
}

const BiometricLockContext = createContext<BiometricLockContextValue | null>(
  null,
);

export function BiometricLockProvider({ children }: { children: ReactNode }) {
  const t = useT();
  const { session, initializing, signOut } = useAuth();
  const [enabled, setEnabled] = useState(false);
  const [hardware, setHardware] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [ready, setReady] = useState(false);
  const [locked, setLocked] = useState(false);
  const [prompting, setPrompting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const appStateRef = useRef(AppState.currentState);
  // When the app was last left unlocked, in this run of it.
  const leftAt = useRef<number | null>(null);
  // Whether this launch is only a return, Android having closed the app
  // moments after it was left.
  const [justLeft, setJustLeft] = useState(false);

  useEffect(() => {
    void Promise.all([
      loadBiometricUnlockEnabled(),
      getBiometricAvailability(),
      loadLeftUnlockedAt(),
    ]).then(([pref, availability, left]) => {
      setJustLeft(left !== null && !lockAsksAgain(left, Date.now()));
      setEnabled(pref);
      setHardware(availability.hardware);
      setEnrolled(availability.enrolled);
      setReady(true);
    });
  }, []);

  const canLock = enabled && hardware && enrolled && Boolean(session);

  // Signing out unlocks. Adjusted while rendering, the pattern React
  // documents for "reset state when an input changes", instead of an effect
  // that renders twice.
  const [previousSession, setPreviousSession] = useState(session);
  if (session !== previousSession) {
    setPreviousSession(session);
    if (!session) {
      setLocked(false);
    }
  }

  // Lock once at launch, as soon as everything the decision needs is known,
  // unless the app was left unlocked moments ago.
  const [restored, setRestored] = useState(false);
  if (!restored && !initializing && ready) {
    setRestored(true);
    if (session && enabled && hardware && enrolled && !justLeft) {
      setLocked(true);
    }
  }

  useEffect(() => {
    const sub = AppState.addEventListener("change", (next) => {
      const prev = appStateRef.current;
      appStateRef.current = next;
      if (!canLock) {
        return;
      }
      // Only leaving an unlocked app starts the grace: closing Pluclair on
      // its lock screen and opening it again must still ask.
      if (next === "background" && !locked) {
        const now = Date.now();
        leftAt.current = now;
        void saveLeftUnlockedAt(now);
      }
      // Nothing noted is the lock's own prompt, which can cover the app.
      if (prev === "background" && next === "active") {
        const left = leftAt.current;
        leftAt.current = null;
        if (left !== null && lockAsksAgain(left, Date.now())) {
          setLocked(true);
        }
      }
    });
    return () => sub.remove();
  }, [canLock, locked]);

  const unlock = useCallback(async () => {
    setPrompting(true);
    setMessage(null);
    const result = await promptBiometric(
      t("biometric.unlockPrompt"),
      t("biometric.cancelLabel"),
    );
    setPrompting(false);
    if (result.success) {
      setLocked(false);
      return;
    }
    setMessage(result.error ?? "biometric.couldNotUnlock");
  }, [t]);

  const autoPromptedRef = useRef(false);

  useEffect(() => {
    if (!locked) {
      autoPromptedRef.current = false;
      return;
    }
    if (!ready || autoPromptedRef.current) {
      return;
    }
    autoPromptedRef.current = true;
    void unlock();
  }, [locked, ready, unlock]);

  const enable = useCallback(async () => {
    const availability = await getBiometricAvailability();
    setHardware(availability.hardware);
    setEnrolled(availability.enrolled);
    if (!availability.hardware || !availability.enrolled) {
      return { error: "biometric.needsSetup" };
    }
    const result = await promptBiometric(
      t("biometric.enablePrompt"),
      t("biometric.cancelLabel"),
    );
    if (!result.success) {
      return { error: result.error ?? "biometric.couldNotEnable" };
    }
    await saveBiometricUnlockEnabled(true);
    setEnabled(true);
    return {};
  }, [t]);

  const disable = useCallback(async () => {
    await saveBiometricUnlockEnabled(false);
    setEnabled(false);
    setLocked(false);
  }, []);

  const value = useMemo(
    () => ({ enabled, hardware, enrolled, ready, enable, disable }),
    [enabled, hardware, enrolled, ready, enable, disable],
  );

  return (
    <BiometricLockContext.Provider value={value}>
      {children}
      <Modal
        visible={locked}
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          /* stay locked */
        }}
      >
        <LockScreen
          prompting={prompting}
          message={message}
          onUnlock={() => {
            void unlock();
          }}
          onPassword={() => {
            void signOut();
          }}
        />
      </Modal>
    </BiometricLockContext.Provider>
  );
}

export function useBiometricLock(): BiometricLockContextValue {
  const ctx = useContext(BiometricLockContext);
  if (!ctx) {
    throw new Error(
      "useBiometricLock must be used within BiometricLockProvider",
    );
  }
  return ctx;
}
