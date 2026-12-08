import { type ReactNode } from "react";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { gradientColors } from "@/components/ui/GradientSurface";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius } from "@/constants/theme";

type BaseProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  subtitle?: string;
  style?: StyleProp<ViewStyle>;
};

type NavRowProps = BaseProps & {
  onPress: () => void;
  showChevron?: boolean;
};

type ToggleRowProps = BaseProps & {
  value: boolean;
  onValueChange: (value: boolean) => void;
};

function SettingsRowShell({
  children,
  style,
  onPress,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const { colors, shadows } = useTheme();
  const gradient = gradientColors("surface", colors);

  const inner = (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.row,
        shadows.card,
        { borderColor: colors.borderLight },
        style,
      ]}
    >
      {children}
    </LinearGradient>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
        {inner}
      </Pressable>
    );
  }

  return inner;
}

export function SettingsNavRow({
  icon,
  label,
  subtitle,
  onPress,
  showChevron = true,
  style,
}: NavRowProps) {
  const { colors } = useTheme();

  return (
    <SettingsRowShell onPress={onPress} style={style}>
      <View style={[styles.iconWrap, { backgroundColor: `${colors.teal}18` }]}>
        <Ionicons name={icon} size={20} color={colors.teal} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.label, { color: colors.navy }]}>{label}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: colors.skyMuted }]}>{subtitle}</Text>
        ) : null}
      </View>
      {showChevron ? (
        <Ionicons name="chevron-forward" size={18} color={colors.skyMuted} />
      ) : null}
    </SettingsRowShell>
  );
}

export function SettingsToggleRow({
  icon,
  label,
  subtitle,
  value,
  onValueChange,
  style,
}: ToggleRowProps) {
  const { colors } = useTheme();

  return (
    <SettingsRowShell style={style}>
      <View style={[styles.iconWrap, { backgroundColor: `${colors.teal}18` }]}>
        <Ionicons name={icon} size={20} color={colors.teal} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.label, { color: colors.navy }]}>{label}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: colors.skyMuted }]}>{subtitle}</Text>
        ) : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: `${colors.teal}88` }}
        thumbColor={value ? colors.teal : colors.white}
        ios_backgroundColor={colors.border}
      />
    </SettingsRowShell>
  );
}

export function SettingsSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.teal }]}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 24 },
  sectionTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.2,
    marginBottom: 10,
    marginLeft: 4,
  },
  sectionBody: { gap: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: 12,
    overflow: "hidden",
  },
  pressed: { opacity: 0.92 },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  copy: { flex: 1 },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 16,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
});
