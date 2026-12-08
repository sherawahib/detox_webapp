import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProductRecommendations } from "@/components/results/ProductRecommendations";
import { CategoryIntroModal } from "@/components/challenge/CategoryIntroModal";
import { api, type QuestionnaireData } from "@/lib/api";
import { useAuth } from "@/lib/auth-store";
import { generateId } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";
import type { ThemeColors } from "@/constants/theme";
import { spacing } from "@/constants/theme";

type Phase = "intro" | "questions" | "review" | "done";

type Props = {
  onComplete?: () => void;
};

export function ChallengeFlow({ onComplete }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createChallengeStyles(colors), [colors]);
  const patient = useAuth((s) => s.patient);
  const scrollRef = useRef<ScrollView>(null);
  const questionYRef = useRef(0);
  const scrollOnNextRef = useRef(false);

  const [data, setData] = useState<QuestionnaireData | null>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [catIndex, setCatIndex] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [scores, setScores] = useState<Record<string, Record<string, number>>>({});
  const [seenIntros, setSeenIntros] = useState<Set<string>>(new Set());
  const [showIntro, setShowIntro] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [result, setResult] = useState<{
    percent: number;
    label: string;
    packageNumber: number;
    assessmentId?: string;
    categories: Array<{ categoryId: string; name: string; percent: number }>;
  } | null>(null);
  const [messageBody, setMessageBody] = useState("");
  const [messageSending, setMessageSending] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [messageError, setMessageError] = useState<string | null>(null);

  useEffect(() => {
    api.questionnaire().then(setData).catch(console.error);
  }, []);

  const category = data?.categories[catIndex];
  const question = category?.questions[qIndex];
  const currentValue =
    category && question ? scores[category.id]?.[question.id] : undefined;

  const scrollToQuestion = useCallback(() => {
    scrollRef.current?.scrollTo({
      y: Math.max(0, questionYRef.current - 12),
      animated: true,
    });
  }, []);

  useEffect(() => {
    if (phase !== "questions" || !category) return;
    if (qIndex !== 0) return;
    if (seenIntros.has(category.id)) return;
    setShowIntro(true);
  }, [phase, catIndex, qIndex, category?.id, seenIntros]);

  useLayoutEffect(() => {
    if (phase !== "questions" || !scrollOnNextRef.current || showIntro) return;
    scrollOnNextRef.current = false;
    requestAnimationFrame(() => scrollToQuestion());
  }, [phase, catIndex, qIndex, showIntro, scrollToQuestion]);

  function onQuestionLayout(e: LayoutChangeEvent) {
    questionYRef.current = e.nativeEvent.layout.y;
  }

  function handleIntroComplete() {
    if (category) {
      setSeenIntros((prev) => new Set(prev).add(category.id));
    }
    setShowIntro(false);
    if (scrollOnNextRef.current) {
      scrollOnNextRef.current = false;
      setTimeout(scrollToQuestion, 100);
    }
  }

  function selectAnswer(value: number) {
    if (!category || !question) return;
    setScores((prev) => ({
      ...prev,
      [category.id]: { ...prev[category.id], [question.id]: value },
    }));
  }

  function goNext() {
    if (!data || !category || currentValue === undefined) return;

    if (qIndex < category.questions.length - 1) {
      scrollOnNextRef.current = true;
      setQIndex((i) => i + 1);
    } else if (catIndex < data.categories.length - 1) {
      scrollOnNextRef.current = true;
      setCatIndex((i) => i + 1);
      setQIndex(0);
    } else {
      setPhase("review");
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  }

  function goPrev() {
    if (!data) return;
    if (phase === "review") {
      setPhase("questions");
      setCatIndex(data.categories.length - 1);
      const lastCat = data.categories[data.categories.length - 1];
      setQIndex(lastCat.questions.length - 1);
      return;
    }
    if (qIndex > 0) {
      scrollOnNextRef.current = true;
      setQIndex((i) => i - 1);
    } else if (catIndex > 0) {
      scrollOnNextRef.current = true;
      const prevCat = data.categories[catIndex - 1];
      setCatIndex((i) => i - 1);
      setQIndex(prevCat.questions.length - 1);
    }
  }

  async function submitChallenge() {
    if (!data) return;
    setSubmitting(true);
    setSubmitError("");

    let grandTotal = 0;
    const maxTotal = 252;
    for (const cat of data.categories) {
      const catScores = scores[cat.id] ?? {};
      for (const q of cat.questions) {
        grandTotal += catScores[q.id] ?? 0;
      }
    }
    const percent = (grandTotal / maxTotal) * 100;
    const label =
      percent <= 20
        ? "Low"
        : percent <= 40
          ? "Mild"
          : percent <= 60
            ? "Moderate"
            : percent <= 80
              ? "High"
              : "Very High";
    const packageNumber =
      percent <= 20 ? 1 : percent <= 40 ? 2 : percent <= 60 ? 3 : percent <= 80 ? 4 : 5;

    const answerDetails = data.categories.map((c) => {
      const catScores = scores[c.id] ?? {};
      return {
        categoryId: c.id,
        name: c.name,
        questions: c.questions.map((q) => {
          const score = catScores[q.id] ?? 0;
          const opt = data.frequencyOptions.find((o) => o.value === score);
          return {
            questionId: q.id,
            text: q.text,
            score,
            scoreLabel: opt?.shortLabel ?? "—",
          };
        }),
      };
    });

    try {
      const res = await api.submitChallenge({
        personal: {
          firstName: patient?.firstName ?? "Guest",
          lastName: patient?.lastName ?? "User",
          email: patient?.email ?? "mobile@acuactiv.com",
          phone: patient?.phone ?? "",
          dateOfBirth: patient?.dateOfBirth ?? "",
          testDate: new Date().toISOString(),
          unitSystem: "imperial",
        },
        categories: data.categories.map((c) => {
          const catScores = scores[c.id] ?? {};
          const score = c.questions.reduce(
            (s, q) => s + (catScores[q.id] ?? 0),
            0,
          );
          return {
            categoryId: c.id,
            name: c.name,
            score,
            maxScore: c.questions.length * 4,
            percent: (score / (c.questions.length * 4)) * 100,
          };
        }),
        scores,
        answerDetails,
        grandTotal,
        maxTotal,
        toxicLevelPercent: percent,
        toxicLevelLabel: label,
        completedAt: new Date().toISOString(),
        submissionId: generateId(),
      });
      setResult({
        percent,
        label,
        packageNumber,
        assessmentId: res.assessment?.id,
        categories: data.categories.map((c) => {
          const catScores = scores[c.id] ?? {};
          const score = c.questions.reduce(
            (s, q) => s + (catScores[q.id] ?? 0),
            0,
          );
          return {
            categoryId: c.id,
            name: c.name,
            percent: (score / (c.questions.length * 4)) * 100,
          };
        }),
      });
      setPhase("done");
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Failed to submit assessment. Please try again.");
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  }

  if (!data) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Loading assessment…</Text>
      </View>
    );
  }

  const answered = Object.values(scores).reduce(
    (n, cat) => n + Object.keys(cat).length,
    0,
  );
  const globalIndex =
    data.categories
      .slice(0, catIndex)
      .reduce((n, c) => n + c.questions.length, 0) +
    qIndex +
    1;

  if (phase === "intro") {
    return (
      <ScrollView contentContainerStyle={styles.pad}>
        <Text style={styles.title}>Detox Challenge</Text>
        <Text style={styles.sub}>
          {data.totalQuestions} questions · {data.categories.length} wellness
          categories · results saved to your account
        </Text>
        <Card>
          {data.categories.map((c) => (
            <Text key={c.id} style={styles.catLine}>
              • {c.name} ({c.questions.length})
            </Text>
          ))}
        </Card>
        <Button
          title="Start Assessment"
          onPress={() => setPhase("questions")}
          style={{ marginTop: 24 }}
        />
      </ScrollView>
    );
  }

  async function sendDoctorMessage() {
    const trimmed = messageBody.trim();
    if (!trimmed || messageSending) return;

    setMessageSending(true);
    setMessageError(null);
    try {
      await api.sendDoctorMessage(trimmed, result?.assessmentId);
      setMessageSent(true);
      setMessageBody("");
    } catch (e) {
      setMessageError(
        e instanceof Error ? e.message : "Could not send your message.",
      );
    } finally {
      setMessageSending(false);
    }
  }

  if (phase === "done" && result) {
    return (
      <ScrollView contentContainerStyle={styles.pad}>
        <Text style={styles.title}>Your results 🎉</Text>
        <Card style={styles.resultCard}>
          <Text style={styles.resultPct}>{result.percent.toFixed(1)}%</Text>
          <Text style={styles.resultLabel}>{result.label} toxic load</Text>
          <Text style={styles.resultPkg}>
            Recommended Package {result.packageNumber}
          </Text>
          <Text style={styles.sub}>
            Saved to your profile with date, time, and full results. You can
            review it anytime under My Profile.
          </Text>
        </Card>

        <View style={styles.messageCard}>
          <ProductRecommendations
            categories={result.categories}
            assessmentId={result.assessmentId}
          />
        </View>

        <Card style={styles.messageCard}>
          <Text style={styles.messageTitle}>Your live diet plan</Text>
          <Text style={styles.sub}>
            A detox diet plan has been generated from your {result.label.toLowerCase()}{" "}
            toxic load. Your care team can personalize it further — check back anytime
            for updates.
          </Text>
          <Button
            title="View my diet plan"
            onPress={() => router.push("/diet-plan")}
            style={{ marginTop: 12 }}
          />
        </Card>

        <Card style={styles.messageCard}>
          <Text style={styles.messageTitle}>Message for care team</Text>
          <Text style={styles.sub}>
            Have a question about your results or detox plan? Send a message —
            the care team will reply in the app.
          </Text>
          {messageSent ? (
            <Text style={styles.messageSuccess}>
              Your message was sent. The care team will reply soon. You can continue
              the conversation anytime under Settings → Message care team.
            </Text>
          ) : (
            <>
              <TextInput
                value={messageBody}
                onChangeText={setMessageBody}
                placeholder="e.g. Should I adjust my diet before starting detox?"
                placeholderTextColor={colors.skyMuted}
                multiline
                numberOfLines={4}
                maxLength={2000}
                style={[
                  styles.messageInput,
                  {
                    color: colors.navy,
                    borderColor: colors.borderLight,
                    backgroundColor: colors.card,
                  },
                ]}
              />
              {messageError ? (
                <Text style={[styles.messageError, { color: colors.error }]}>
                  {messageError}
                </Text>
              ) : null}
              <Button
                title={messageSending ? "Sending…" : "Send message"}
                onPress={sendDoctorMessage}
                disabled={messageSending || !messageBody.trim()}
                style={{ marginTop: 12 }}
              />
            </>
          )}
        </Card>

        <Button
          title="Done"
          variant="secondary"
          onPress={onComplete ?? (() => {})}
          style={{ marginTop: 16 }}
        />
      </ScrollView>
    );
  }

  if (phase === "review") {
    return (
      <ScrollView contentContainerStyle={styles.pad}>
        <Text style={styles.title}>Review answers</Text>
        <Text style={styles.sub}>
          {answered} of {data.totalQuestions} answered
        </Text>
        {data.categories.map((c) => {
          const count = Object.keys(scores[c.id] ?? {}).length;
          const complete = count === c.questions.length;
          return (
            <Card key={c.id} style={styles.reviewRow}>
              <Text style={styles.reviewName}>{c.name}</Text>
              <Text
                style={[
                  styles.reviewCount,
                  complete ? styles.complete : styles.incomplete,
                ]}
              >
                {count}/{c.questions.length}
              </Text>
            </Card>
          );
        })}
        {submitError ? (
          <Text style={[styles.submitError, { color: colors.error }]}>{submitError}</Text>
        ) : null}
        <View style={styles.navRow}>
          <Button title="Back" variant="secondary" onPress={goPrev} style={styles.navBtn} />
          <Button
            title={submitting ? "Submitting…" : "Submit"}
            onPress={submitChallenge}
            loading={submitting}
            disabled={answered < data.totalQuestions}
            style={styles.navBtnFlex}
          />
        </View>
      </ScrollView>
    );
  }

  return (
    <>
      <CategoryIntroModal
        visible={showIntro}
        categoryName={category?.name ?? ""}
        questionCount={category?.questions.length ?? 0}
        onComplete={handleIntroComplete}
      />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.pad}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.progressWrap}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${(globalIndex / data.totalQuestions) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {globalIndex} / {data.totalQuestions}
          </Text>
        </View>

        <Text style={styles.catBadge}>{category?.name}</Text>

        <View onLayout={onQuestionLayout}>
          <Text style={styles.qNum}>
            Question {qIndex + 1} of {category?.questions.length}
          </Text>
          <Text style={styles.question}>{question?.text}</Text>

          <View style={styles.options}>
            {data.frequencyOptions.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => selectAnswer(opt.value)}
                style={({ pressed }) => [pressed && { opacity: 0.92 }]}
              >
                <LinearGradient
                  colors={
                    currentValue === opt.value
                      ? [colors.accentSoft, colors.surfaceGradient[1]]
                      : colors.surfaceGradient
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[
                    styles.option,
                    currentValue === opt.value && styles.optionOn,
                  ]}
                >
                <Text style={styles.emoji}>{opt.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.optTitle}>{opt.shortLabel}</Text>
                  <Text style={styles.optDesc}>{opt.label}</Text>
                </View>
                {currentValue === opt.value && (
                  <Text style={styles.check}>✓</Text>
                )}
                </LinearGradient>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.navRow}>
          <Button
            title="Back"
            variant="secondary"
            onPress={goPrev}
            style={styles.navBtn}
            disabled={catIndex === 0 && qIndex === 0}
          />
          <Button
            title={
              catIndex === data.categories.length - 1 &&
              qIndex === (category?.questions.length ?? 1) - 1
                ? "Review"
                : "Next"
            }
            onPress={goNext}
            disabled={currentValue === undefined}
            style={styles.navBtnFlex}
          />
        </View>
      </ScrollView>
    </>
  );
}

function createChallengeStyles(colors: ThemeColors) {
  return StyleSheet.create({
  pad: { padding: spacing.lg, paddingBottom: 130 },
  loading: { flex: 1, alignItems: "center", justifyContent: "center" },
  loadingText: { color: colors.skyMuted },
  title: { fontSize: 26, fontWeight: "800", color: colors.navy },
  sub: { fontSize: 14, color: colors.skyMuted, marginVertical: 12, lineHeight: 20 },
  catLine: { fontSize: 14, color: colors.navy, marginBottom: 6 },
  progressWrap: { marginBottom: 16 },
  progressTrack: {
    height: 8,
    backgroundColor: colors.accentSoft,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: colors.teal, borderRadius: 4 },
  progressText: {
    fontSize: 12,
    color: colors.skyMuted,
    marginTop: 6,
    textAlign: "right",
  },
  catBadge: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.teal,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  qNum: { fontSize: 13, color: colors.skyMuted, marginTop: 8, marginBottom: 8 },
  question: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.navy,
    lineHeight: 30,
    marginBottom: 20,
  },
  options: { gap: 10 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.borderLight,
    overflow: "hidden",
  },
  optionOn: { borderColor: colors.teal },
  emoji: { fontSize: 28 },
  optTitle: { fontSize: 15, fontWeight: "700", color: colors.navy },
  optDesc: { fontSize: 12, color: colors.skyMuted, marginTop: 2 },
  check: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.white,
    backgroundColor: colors.teal,
    width: 24,
    height: 24,
    textAlign: "center",
    lineHeight: 24,
    borderRadius: 12,
    overflow: "hidden",
  },
  navRow: { flexDirection: "row", gap: 12, marginTop: 24 },
  submitError: { marginTop: 16, fontSize: 14, lineHeight: 20, textAlign: "center" },
  navBtn: { minWidth: 100 },
  navBtnFlex: { flex: 1 },
  resultCard: { backgroundColor: colors.accentSoft, alignItems: "center" },
  resultPct: { fontSize: 52, fontWeight: "800", color: colors.teal },
  resultLabel: { fontSize: 18, fontWeight: "600", color: colors.navy },
  resultPkg: { fontSize: 15, color: colors.teal, marginTop: 8 },
  messageCard: { marginTop: 20 },
  messageTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.navy,
    marginBottom: 4,
  },
  messageInput: {
    marginTop: 8,
    minHeight: 110,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    lineHeight: 21,
    textAlignVertical: "top",
  },
  messageSuccess: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 20,
    color: colors.teal,
    fontWeight: "600",
  },
  messageError: { marginTop: 8, fontSize: 13 },
  reviewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingVertical: 14,
  },
  reviewName: { fontSize: 15, fontWeight: "600", color: colors.navy },
  reviewCount: { fontSize: 14, fontWeight: "700" },
  complete: { color: colors.success },
  incomplete: { color: colors.warning },
  });
}
