import { useCallback, useEffect, useRef, useState } from "react";
import { isSpeechRecognitionAvailable, loadSpeechRecognition } from "@/lib/speech-recognition";
import { isExpoGo } from "@/lib/runtime";

type Options = {
  onTranscript: (text: string, isFinal: boolean) => void;
  onError?: (message: string) => void;
};

export function useSpeechInput({ onTranscript, onError }: Options) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  const subsRef = useRef<Array<{ remove: () => void }>>([]);
  const probingRef = useRef(false);

  useEffect(() => {
    return () => {
      subsRef.current.forEach((s) => s.remove());
      subsRef.current = [];
      void loadSpeechRecognition().then((mod) => mod?.ExpoSpeechRecognitionModule.stop());
    };
  }, []);

  const ensureSupported = useCallback(async () => {
    if (isExpoGo()) {
      setSupported(false);
      return false;
    }
    if (supported === true) return true;
    if (supported === false) return false;
    if (probingRef.current) return false;

    probingRef.current = true;
    try {
      const available = await isSpeechRecognitionAvailable();
      setSupported(available);
      return available;
    } finally {
      probingRef.current = false;
    }
  }, [supported]);

  const stopListening = useCallback(async () => {
    try {
      const mod = await loadSpeechRecognition();
      mod?.ExpoSpeechRecognitionModule.stop();
    } catch {
      /* ignore */
    }
    setListening(false);
  }, []);

  const startListening = useCallback(async () => {
    if (isExpoGo()) {
      onError?.("Voice commands need a development build. Type your question instead.");
      setSupported(false);
      return;
    }

    const ready = await ensureSupported();
    if (!ready) {
      onError?.("Voice commands aren't available in this build. Type your question instead.");
      return;
    }

    try {
      const mod = await loadSpeechRecognition();
      if (!mod) {
        onError?.("Voice commands aren't available in this build. Type your question instead.");
        setSupported(false);
        return;
      }

      const { ExpoSpeechRecognitionModule } = mod;

      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) {
        onError?.("Allow microphone access to use voice commands.");
        return;
      }

      subsRef.current.forEach((s) => s.remove());
      subsRef.current = [];

      subsRef.current.push(
        ExpoSpeechRecognitionModule.addListener("result", (event) => {
          const text = event.results[0]?.transcript?.trim();
          if (text) onTranscript(text, event.isFinal ?? false);
        }),
      );
      subsRef.current.push(
        ExpoSpeechRecognitionModule.addListener("end", () => setListening(false)),
      );
      subsRef.current.push(
        ExpoSpeechRecognitionModule.addListener("error", (event) => {
          setListening(false);
          if (event.error !== "aborted") {
            onError?.("Voice recognition unavailable. Type your question instead.");
          }
        }),
      );

      ExpoSpeechRecognitionModule.start({
        lang: "en-US",
        interimResults: true,
        continuous: false,
      });
      setListening(true);
      setSupported(true);
    } catch {
      setSupported(false);
      onError?.("Voice commands aren't available in this build. Type your question instead.");
    }
  }, [ensureSupported, onError, onTranscript]);

  const toggleListening = useCallback(() => {
    if (listening) {
      void stopListening();
    } else {
      void startListening();
    }
  }, [listening, startListening, stopListening]);

  return {
    listening,
    supported: supported === true,
    checking: supported === null && !isExpoGo(),
    toggleListening,
    stopListening,
  };
}
