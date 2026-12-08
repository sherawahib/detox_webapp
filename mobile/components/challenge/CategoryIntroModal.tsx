import { useEffect, useMemo, useState } from "react";
import { Modal, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  visible: boolean;
  categoryName: string;
  questionCount: number;
  onComplete: () => void;
};

const DURATION_MS = 4000;

export function CategoryIntroModal({
  visible,
  categoryName,
  questionCount,
  onComplete,
}: Props) {
  const { colors } = useTheme();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) {
      setProgress(0);
      return;
    }

    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / DURATION_MS) * 100);
      setProgress(pct);
      if (elapsed >= DURATION_MS) {
        clearInterval(interval);
        onComplete();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [visible, categoryName, onComplete]);

  const gradient = useMemo(
    () => [colors.gradientStart, colors.gradientEnd] as const,
    [colors.gradientStart, colors.gradientEnd],
  );

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={[styles.overlay, { backgroundColor: colors.overlay }]}>
        <LinearGradient colors={gradient} style={styles.card}>
          <Text style={styles.badge}>Starting section</Text>
          <Text style={styles.title}>{categoryName}</Text>
          <Text style={styles.sub}>{questionCount} questions in this section</Text>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${progress}%` }]} />
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  card: { borderRadius: 24, padding: 32, alignItems: "center" },
  badge: {
    fontSize: 11,
    fontWeight: "700",
    color: "rgba(255,255,255,0.8)",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#ffffff",
    marginTop: 12,
    textAlign: "center",
  },
  sub: { fontSize: 14, color: "rgba(255,255,255,0.9)", marginTop: 8 },
  barTrack: {
    width: "100%",
    height: 6,
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 3,
    marginTop: 24,
    overflow: "hidden",
  },
  barFill: { height: "100%", backgroundColor: "#ffffff", borderRadius: 3 },
});
