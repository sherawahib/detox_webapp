import type { MutableRefObject } from "react";
import { Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSpeechInput } from "@/hooks/useSpeechInput";
import type { ThemeColors } from "@/constants/theme";

type Props = {
  colors: ThemeColors;
  micStyle: object;
  loading: boolean;
  onSendMessage: (text: string) => void;
  onInputChange: (text: string) => void;
  onVoiceHint: (hint: string | null) => void;
  pendingVoiceSend: MutableRefObject<boolean>;
};

export function ChatVoiceMic({
  colors,
  micStyle,
  loading,
  onSendMessage,
  onInputChange,
  onVoiceHint,
  pendingVoiceSend,
}: Props) {
  const { listening, supported, checking, toggleListening } = useSpeechInput({
    onTranscript: (text, isFinal) => {
      onInputChange(text);
      if (isFinal && pendingVoiceSend.current) {
        pendingVoiceSend.current = false;
        onSendMessage(text);
      }
    },
    onError: (message) => onVoiceHint(message),
  });

  function handleMicPress() {
    if (loading) return;
    if (checking) {
      onVoiceHint("Checking voice support…");
      return;
    }
    if (!supported) {
      onVoiceHint("Voice needs a dev build. Type your question below.");
      return;
    }
    if (listening) {
      pendingVoiceSend.current = true;
      toggleListening();
      return;
    }
    pendingVoiceSend.current = false;
    onVoiceHint("Listening… tap mic again when done");
    toggleListening();
  }

  return (
    <Pressable
      onPress={handleMicPress}
      style={[
        micStyle,
        {
          backgroundColor: listening ? "rgba(239,68,68,0.12)" : colors.accentSoft,
          borderColor: listening ? colors.error : colors.borderLight,
          opacity: supported || checking ? 1 : 0.55,
        },
      ]}
      accessibilityLabel={listening ? "Stop voice input" : "Start voice input"}
    >
      <Ionicons
        name={listening ? "mic" : "mic-outline"}
        size={22}
        color={listening ? colors.error : colors.teal}
      />
    </Pressable>
  );
}
