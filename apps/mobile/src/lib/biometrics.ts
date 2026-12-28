import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalAuthentication from "expo-local-authentication";

const STORAGE_KEY = "pluclair.biometric-unlock";
const LEFT_KEY = "pluclair.left-unlocked-at";

export interface BiometricAvailability {
  hardware: boolean;
  enrolled: boolean;
}

export async function loadBiometricUnlockEnabled(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEY);
    return value === "1";
  } catch {
    return false;
  }
}

export async function saveBiometricUnlockEnabled(
  enabled: boolean,
): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
}

/**
 * When the app was last left while unlocked (epoch ms). Kept on the device
 * because Android often closes an app left for another: without it, coming
 * back would be a launch, and a launch would ask every time.
 */
export async function loadLeftUnlockedAt(): Promise<number | null> {
  try {
    const value = Number(await AsyncStorage.getItem(LEFT_KEY));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

export async function saveLeftUnlockedAt(at: number): Promise<void> {
  try {
    await AsyncStorage.setItem(LEFT_KEY, String(at));
  } catch {
    // The next launch asks, which is the safe way to be wrong.
  }
}

export async function getBiometricAvailability(): Promise<BiometricAvailability> {
  try {
    const [hardware, enrolled] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]);
    return { hardware, enrolled };
  } catch {
    return { hardware: false, enrolled: false };
  }
}

/**
 * Errors come back as message keys (`biometric.*`), which the screen showing
 * them resolves; the system's own warning text passes through as it is.
 */
export async function promptBiometric(
  promptMessage: string,
  cancelLabel: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel,
      disableDeviceFallback: false,
    });
    if (result.success) {
      return { success: true };
    }
    if (result.error === "user_cancel" || result.error === "system_cancel") {
      return { success: false, error: "biometric.cancelled" };
    }
    return {
      success: false,
      error: result.warning ?? "biometric.failed",
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "biometric.failed",
    };
  }
}
