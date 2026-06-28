import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../components/AppButton";
import { Screen } from "../components/Screen";
import { colors, radii, spacing } from "../constants/theme";
import { Garden, getGardens } from "../services/garden";
import { getPlants, Plant } from "../services/plants";
import { getMonthlyTasks, MonthlyTask } from "../services/tasks";

export default function Home() {
  const [garden, setGarden] = useState<Garden | null>(null);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [tasks, setTasks] = useState<MonthlyTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [gardens, plantData, taskData] = await Promise.all([
        getGardens(),
        getPlants(),
        getMonthlyTasks(),
      ]);

      setGarden(gardens[0] ?? null);
      setPlants(plantData);
      setTasks(taskData);
      setLoading(false);
    }

    load();
  }, []);

  if (loading) {
    return (
      <Screen scroll={false} centered>
        <View style={styles.loadingCard}>
          <ActivityIndicator />
          <Text style={styles.loadingText}>Loading Damgaardshaven...</Text>
        </View>
      </Screen>
    );
  }

  const completedTasks = tasks.filter((task) => task.completed).length;

  return (
    <Screen>
      <View style={styles.hero}>
        <View style={styles.sun} />
        <View style={styles.leafBubble}>
          <Text style={styles.emoji}>🌱</Text>
        </View>

        <Text style={styles.kicker}>Ida & Nikolai’s garden</Text>
        <Text style={styles.title}>{garden?.name ?? "Damgaardshaven"}</Text>
        <Text style={styles.subtitle}>
          A shared summer-brain for watering, pruning, feeding and remembering
          what the heck plant #41 is.
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>🌿</Text>
          <Text style={styles.statNumber}>{plants.length}</Text>
          <Text style={styles.statLabel}>plants mapped</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>✅</Text>
          <Text style={styles.statNumber}>
            {completedTasks}/{tasks.length}
          </Text>
          <Text style={styles.statLabel}>tasks this month</Text>
        </View>
      </View>

      <View style={styles.actionsGrid}>
        <AppButton
          icon="🗓️"
          title="This month’s tasks"
          subtitle="Pruning, watering, feeding and garden checks."
          onPress={() => router.push("/tasks")}
        />

        <AppButton
          icon="🌸"
          title="Plants"
          subtitle="Browse care notes for every mapped plant."
          onPress={() => router.push("/plants")}
        />

        <AppButton
          icon="🗺️"
          title="Garden map"
          subtitle="Edit plants, notes and care details."
          onPress={() => router.push("/map")}
        />
      </View>

      <View style={styles.footerCard}>
        <Text style={styles.footerTitle}>Today’s garden vibe</Text>
        <Text style={styles.footerText}>
          Check anything newly planted, thirsty pots, berries in fruit, and
          anything looking dramatic. Plants are basically toddlers with roots.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  loadingCard: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: "center",
  },
  loadingText: {
    marginTop: spacing.md,
    color: colors.text,
    fontWeight: "700",
  },
  hero: {
    marginTop: spacing.md,
    marginBottom: spacing.xl,
    padding: spacing.xl,
    borderRadius: radii.xl,
    backgroundColor: colors.backgroundTop,
    borderColor: "#D0E7C4",
    borderWidth: 1,
    alignItems: "center",
    overflow: "hidden",
  },
  sun: {
    position: "absolute",
    top: -32,
    right: -28,
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: "#FFE39A",
    opacity: 0.9,
  },
  leafBubble: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
    borderColor: colors.border,
    borderWidth: 1,
  },
  emoji: {
    fontSize: 44,
  },
  kicker: {
    color: colors.green,
    fontWeight: "900",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    fontSize: 12,
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: 40,
    fontWeight: "900",
    color: colors.text,
    textAlign: "center",
  },
  subtitle: {
    marginTop: spacing.md,
    fontSize: 16,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 23,
    maxWidth: 620,
  },
  statsRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.lg,
    alignItems: "center",
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  statNumber: {
    fontSize: 34,
    fontWeight: "900",
    color: colors.greenDark,
  },
  statLabel: {
    marginTop: 4,
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
  },
  actionsGrid: {
    marginBottom: spacing.lg,
  },
  footerCard: {
    backgroundColor: colors.cardWarm,
    borderColor: "#EED38D",
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  footerTitle: {
    color: colors.text,
    fontWeight: "900",
    fontSize: 18,
    marginBottom: spacing.sm,
  },
  footerText: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
});
