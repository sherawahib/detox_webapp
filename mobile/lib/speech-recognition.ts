import { isExpoGo } from "@/lib/runtime";

type SpeechModule = typeof import("expo-speech-recognition");

let cached: SpeechModule | null | undefined;

/**
 * Loads expo-speech-recognition only in dev/production builds.
 * Never import this package at module scope — it calls requireNativeModule on load.
 */
export async function loadSpeechRecognition(): Promise<SpeechModule | null> {
  if (isExpoGo()) return null;
  if (cached !== undefined) return cached;

  try {
    cached = await import("expo-speech-recognition");
    return cached;
  } catch {
    cached = null;
    return null;
  }
}

export async function isSpeechRecognitionAvailable() {
  const mod = await loadSpeechRecognition();
  if (!mod) return false;
  try {
    return mod.ExpoSpeechRecognitionModule.isRecognitionAvailable();
  } catch {
    return false;
  }
}
