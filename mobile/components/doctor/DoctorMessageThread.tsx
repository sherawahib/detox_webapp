import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { gradientColors } from "@/components/ui/GradientSurface";
import { useTheme } from "@/hooks/useTheme";
import { api, type DoctorMessage } from "@/lib/api";
import type { ThemeColors } from "@/constants/theme";
import { fonts, spacing } from "@/constants/theme";

const MAX_LENGTH = 2000;

type Props = {
  assessmentId?: string;
  bottomInset?: number;
  compact?: boolean;
};

export function DoctorMessageThread({
  assessmentId,
  bottomInset = 0,
  compact = false,
}: Props) {
  const { colors } = useTheme();
  const styles = createStyles(colors, compact);
  const listRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<DoctorMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const { messages: list } = await api.doctorMessages();
      setMessages(list);
    } catch {
      setError("Could not load messages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const scrollToEnd = useCallback(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
  }, []);

  useEffect(() => {
    if (!loading && messages.length > 0) scrollToEnd();
  }, [loading, messages.length, scrollToEnd]);

  async function send() {
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setError(null);
    try {
      const { message } = await api.sendDoctorMessage(trimmed, assessmentId);
      setMessages((prev) => [...prev, message]);
      setInput("");
      scrollToEnd();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to send message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={compact ? 0 : 8}
    >
      {loading ? (
        <Text style={styles.muted}>Loading conversation…</Text>
      ) : messages.length === 0 ? (
        <Text style={styles.muted}>
          No messages yet. Ask the care team about your results, detox plan, or
          next steps.
        </Text>
      ) : (
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => {
            const fromPatient = item.senderRole === "patient";
            return (
              <View
                style={[
                  styles.bubble,
                  fromPatient ? styles.bubblePatient : styles.bubbleDoctor,
                ]}
              >
                <Text
                  style={[
                    styles.bubbleText,
                    fromPatient ? styles.bubbleTextPatient : styles.bubbleTextDoctor,
                  ]}
                >
                  {item.body}
                </Text>
                <Text
                  style={[
                    styles.bubbleMeta,
                    fromPatient ? styles.bubbleMetaPatient : styles.bubbleMetaDoctor,
                  ]}
                >
                  {fromPatient ? "You" : "Care team"} ·{" "}
                  {new Date(item.createdAt).toLocaleString()}
                </Text>
              </View>
            );
          }}
        />
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={[styles.composer, { paddingBottom: bottomInset }]}>
        <View style={styles.inputShell}>
          <LinearGradient
            colors={gradientColors("input", colors)}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.inputGrad}
          >
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Type your message for the care team…"
              placeholderTextColor={colors.skyMuted}
              multiline
              maxLength={MAX_LENGTH}
              style={styles.input}
            />
          </LinearGradient>
        </View>
        <Pressable
          onPress={send}
          disabled={sending || !input.trim()}
          style={({ pressed }) => [
            styles.sendBtn,
            { backgroundColor: colors.teal, opacity: pressed || sending || !input.trim() ? 0.6 : 1 },
          ]}
        >
          <Ionicons name="send" size={18} color="#fff" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function createStyles(colors: ThemeColors, compact: boolean) {
  return StyleSheet.create({
    root: { flex: compact ? undefined : 1 },
    list: { gap: 10, paddingBottom: spacing.sm },
    muted: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.skyMuted,
      lineHeight: 20,
      marginBottom: spacing.md,
    },
    bubble: {
      maxWidth: "88%",
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    bubblePatient: {
      alignSelf: "flex-end",
      backgroundColor: colors.teal,
    },
    bubbleDoctor: {
      alignSelf: "flex-start",
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.borderLight,
    },
    bubbleText: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
    bubbleTextPatient: { color: "#fff" },
    bubbleTextDoctor: { color: colors.navy },
    bubbleMeta: { marginTop: 6, fontFamily: fonts.body, fontSize: 10 },
    bubbleMetaPatient: { color: "rgba(255,255,255,0.75)" },
    bubbleMetaDoctor: { color: colors.skyMuted },
    error: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.error,
      marginBottom: spacing.sm,
    },
    composer: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: 10,
      marginTop: spacing.sm,
    },
    inputShell: { flex: 1, borderRadius: 14, overflow: "hidden" },
    inputGrad: {
      borderWidth: 1,
      borderColor: colors.borderLight,
      borderRadius: 14,
      minHeight: 44,
      maxHeight: 120,
      justifyContent: "center",
    },
    input: {
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.navy,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    sendBtn: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
    },
  });
}
