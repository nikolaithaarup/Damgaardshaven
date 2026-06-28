import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radii, spacing } from "../constants/theme";

type AppButtonProps = {
  title: string;
  subtitle?: string;
  icon?: string;
  onPress: () => void;
};

export function AppButton({ title, subtitle, icon, onPress }: AppButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
      onPress={onPress}
    >
      <View style={styles.iconCircle}>
        <Text style={styles.icon}>{icon ?? "🌿"}</Text>
      </View>

      <View style={styles.textBlock}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>

      <View style={styles.arrowCircle}>
        <Text style={styles.chevron}>›</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 96,
  },
  buttonPressed: {
    transform: [{ scale: 0.985 }],
    backgroundColor: colors.cardSoft,
  },
  iconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.md,
    borderWidth: 1,
    borderColor: "#C8E6BF",
  },
  icon: {
    fontSize: 27,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: 19,
    fontWeight: "900",
    color: colors.text,
  },
  subtitle: {
    marginTop: 5,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  arrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.backgroundTop,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing.sm,
  },
  chevron: {
    fontSize: 30,
    lineHeight: 30,
    color: colors.greenDark,
    marginTop: -2,
  },
});
