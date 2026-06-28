import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../components/AppButton";
import { Screen } from "../components/Screen";
import { colors, spacing } from "../constants/theme";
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
      <Screen scroll={false}>
        <View style={styles.center}>
          <ActivityIndicator />
          <Text style={styles.loadingText}>Loading Damgaardshaven...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.emoji}>🌱</Text>
        <Text style={styles.title}>{garden?.name ?? "Damgaardshaven"}</Text>
        <Text style={styles.subtitle}>
          Your shared plant organiser for the garden.
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{plants.length}</Text>
          <Text style={styles.statLabel}>plants</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{tasks.length}</Text>
          <Text style={styles.statLabel}>tasks this month</Text>
        </View>
      </View>

      <AppButton
        icon="🗓️"
        title="This month’s tasks"
        subtitle="Pruning, watering, feeding and checks."
        onPress={() => router.push("/tasks")}
      />

      <AppButton
        icon="🌸"
        title="Plants"
        subtitle="Browse Ida’s garden catalogue."
        onPress={() => router.push("/plants")}
      />

      <AppButton
        icon="🗺️"
        title="Garden map"
        subtitle="Find plants by map number."
        onPress={() => router.push("/map")}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: spacing.md,
    color: colors.text,
  },
  hero: {
    alignItems: "center",
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  emoji: {
    fontSize: 52,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 34,
    fontWeight: "900",
    color: colors.text,
    textAlign: "center",
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: 16,
    color: colors.muted,
    textAlign: "center",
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
    borderRadius: 18,
    padding: spacing.md,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 30,
    fontWeight: "900",
    color: colors.greenDark,
  },
  statLabel: {
    marginTop: 2,
    fontSize: 14,
    color: colors.muted,
  },
});
