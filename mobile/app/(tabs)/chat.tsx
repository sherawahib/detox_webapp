import { lazy, Suspense, useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { gradientColors } from "@/components/ui/GradientSurface";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { Screen } from "@/components/Screen";
import { useTheme } from "@/hooks/useTheme";
import { isExpoGo } from "@/lib/runtime";
import { useAuth } from "@/lib/auth-store";
import { buildOfflineChatReply } from "@/lib/chat-fallback";
import {
  localChatOverride,
  sanitizePatientFacingText,
} from "@/lib/clinic";
import type { ThemeColors } from "@/constants/theme";
import { fonts, spacing } from "@/constants/theme";
import { api, type ChatMessage } from "@/lib/api";

const ChatVoiceMic = lazy(() =>
  import("@/components/chat/ChatVoiceMic").then((m) => ({ default: m.ChatVoiceMic })),
);

const SUGGESTIONS = [
  "What is toxic burden?",
  // Booking — re-enable when MOBILE_FEATURES.booking is true
  // "How do I book a session?",
  "Foods for digestive detox?",
  // Clinic location — re-enable when MOBILE_FEATURES.location is true
  // "Where is the clinic?",
];

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const patient = useAuth((s) => s.patient);
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const tabBarInset = Math.max(insets.bottom, 8) + 88;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
        content:
          "Hi! I'm your Health Challenge Test Coach — ask about detox, toxic load, diet, or any app feature.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [live, setLive] = useState<boolean | null>(null);
  const [voiceHint, setVoiceHint] = useState<string | null>(null);
  const listRef = useRef<FlatList>(null);
  const pendingVoiceSend = useRef(false);

  const scrollToEnd = useCallback(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
  }, []);

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      const userMsg: ChatMessage = { role: "user", content: trimmed };
      const history = [...messages, userMsg];
      setMessages(history);
      setInput("");
      setLoading(true);
      setVoiceHint(null);
      scrollToEnd();

      try {
        // Never ask the live API about owner / booking / address / phone — old server still leaks Gavish.
        const local = localChatOverride(trimmed, patient?.firstName);
        if (local) {
          setLive(false);
          setMessages([...history, { role: "assistant", content: local }]);
          scrollToEnd();
          return;
        }

        const res = await api.chat(trimmed, messages);
        setLive(res.live);
        setMessages([
          ...history,
          {
            role: "assistant",
            content: sanitizePatientFacingText(res.reply),
          },
        ]);
        scrollToEnd();
      } catch {
        const offline = sanitizePatientFacingText(
          buildOfflineChatReply(trimmed, patient?.firstName),
        );
        setLive(false);
        setMessages([...history, { role: "assistant", content: offline }]);
        scrollToEnd();
      } finally {
        setLoading(false);
      }
    },
    [loading, messages, patient?.firstName, scrollToEnd],
  );

  const handleExpoGoMicPress = () => {
    setVoiceHint("Voice commands need a development build. Type your question below.");
  };

  return (
    <Screen padded={false} inTabs style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
      >
        <LinearGradient
          colors={gradientColors("card", colors)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View>
            <Text style={styles.title}>Health Challenge Test Coach</Text>
            <Text style={styles.badge}>
              {live === null
                ? "Detox · diet · wellness"
                : live
                  ? "● Live AI + knowledge base"
                  : "● Smart assistant"}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <View style={[styles.aiIcon, { backgroundColor: colors.accentSoft }]}>
              <Ionicons name="sparkles" size={22} color={colors.teal} />
            </View>
            <DarkModeToggle />
          </View>
        </LinearGradient>

        <FlatList
          ref={listRef}
          style={styles.flex}
          data={messages}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={scrollToEnd}
          ListFooterComponent={
            loading ? (
              <View style={styles.typingRow}>
                <ActivityIndicator size="small" color={colors.teal} />
                <Text style={styles.typingText}>Thinking…</Text>
              </View>
            ) : null
          }
          renderItem={({ item }) =>
            item.role === "user" ? (
              <View style={[styles.bubble, styles.userBubble]}>
                <Text style={[styles.bubbleText, styles.userText]}>{item.content}</Text>
              </View>
            ) : (
              <LinearGradient
                colors={gradientColors("surface", colors)}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.bubble, styles.aiBubble, { borderColor: colors.borderLight }]}
              >
                <Text style={styles.bubbleText}>{item.content}</Text>
              </LinearGradient>
            )
          }
        />

        {messages.length <= 1 ? (
          <View style={styles.suggestions}>
            {SUGGESTIONS.map((s) => (
              <Pressable key={s} onPress={() => void sendMessage(s)}>
                <LinearGradient
                  colors={gradientColors("card", colors)}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.chip, { borderColor: colors.borderLight }]}
                >
                  <Text style={[styles.chipText, { color: colors.teal }]}>{s}</Text>
                </LinearGradient>
              </Pressable>
            ))}
          </View>
        ) : null}

        {voiceHint ? (
          <Text style={[styles.voiceHint, { color: colors.skyMuted }]}>{voiceHint}</Text>
        ) : null}

        <LinearGradient
          colors={gradientColors("card", colors)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.inputBar,
            {
              borderTopColor: colors.borderLight,
              paddingBottom: tabBarInset,
            },
          ]}
        >
          {isExpoGo() ? (
            <Pressable
              onPress={handleExpoGoMicPress}
              style={[
                styles.micBtn,
                {
                  backgroundColor: colors.accentSoft,
                  borderColor: colors.borderLight,
                  opacity: 0.55,
                },
              ]}
              accessibilityLabel="Voice input unavailable in Expo Go"
            >
              <Ionicons name="mic-outline" size={22} color={colors.teal} />
            </Pressable>
          ) : (
            <Suspense
              fallback={
                <View
                  style={[
                    styles.micBtn,
                    {
                      backgroundColor: colors.accentSoft,
                      borderColor: colors.borderLight,
                    },
                  ]}
                >
                  <ActivityIndicator size="small" color={colors.teal} />
                </View>
              }
            >
              <ChatVoiceMic
                colors={colors}
                micStyle={styles.micBtn}
                loading={loading}
                onSendMessage={(text) => void sendMessage(text)}
                onInputChange={setInput}
                onVoiceHint={setVoiceHint}
                pendingVoiceSend={pendingVoiceSend}
              />
            </Suspense>
          )}

          <LinearGradient
            colors={gradientColors("input", colors)}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.inputGrad, { borderColor: colors.borderLight }]}
          >
          <TextInput
            style={[
              styles.input,
              { color: colors.navy },
            ]}
            value={input}
            onChangeText={setInput}
            placeholder="Ask about detox, wellness, diet…"
            placeholderTextColor={colors.skyMuted}
            multiline
            maxLength={500}
            onSubmitEditing={() => void sendMessage(input)}
            blurOnSubmit={false}
          />
          </LinearGradient>

          <Pressable
            onPress={() => void sendMessage(input)}
            style={[
              styles.sendBtn,
              { backgroundColor: colors.teal, opacity: loading || !input.trim() ? 0.5 : 1 },
            ]}
            disabled={loading || !input.trim()}
          >
            <Ionicons name="send" size={20} color={colors.white} />
          </Pressable>
        </LinearGradient>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    screen: { paddingBottom: 0 },
    flex: { flex: 1 },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
      overflow: "hidden",
    },
    title: {
      fontFamily: fonts.displayMedium,
      fontSize: 20,
      color: colors.navy,
    },
    badge: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.teal,
      marginTop: 2,
    },
    aiIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
    },
    headerActions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    list: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.sm,
      flexGrow: 1,
    },
    bubble: { maxWidth: "88%", padding: 14, borderRadius: 16, marginBottom: 10 },
    userBubble: {
      alignSelf: "flex-end",
      backgroundColor: colors.teal,
      borderBottomRightRadius: 4,
    },
    aiBubble: {
      alignSelf: "flex-start",
      borderWidth: 1,
      borderBottomLeftRadius: 4,
      overflow: "hidden",
    },
    bubbleText: {
      fontFamily: fonts.body,
      fontSize: 15,
      lineHeight: 22,
      color: colors.navy,
    },
    userText: { color: colors.white },
    typingRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingVertical: 8,
    },
    typingText: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.skyMuted,
    },
    suggestions: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.sm,
    },
    chip: {
      borderWidth: 1,
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 7,
      overflow: "hidden",
    },
    chipText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
    },
    voiceHint: {
      fontFamily: fonts.body,
      fontSize: 11,
      textAlign: "center",
      paddingHorizontal: spacing.lg,
      paddingBottom: 4,
    },
    inputBar: {
      flexDirection: "row",
      alignItems: "flex-end",
      paddingHorizontal: spacing.md,
      paddingTop: spacing.sm,
      gap: 8,
      borderTopWidth: 1,
    },
    micBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      marginBottom: 2,
    },
    inputGrad: {
      flex: 1,
      borderRadius: 22,
      borderWidth: 1,
      overflow: "hidden",
    },
    input: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      fontSize: 15,
      maxHeight: 100,
      minHeight: 44,
      fontFamily: fonts.body,
      backgroundColor: "transparent",
    },
    sendBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 2,
    },
  });
}
