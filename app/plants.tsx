import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TextInput } from "react-native";
import { PlantCard } from "../components/PlantCard";
import { Screen } from "../components/Screen";
import { colors, spacing } from "../constants/theme";
import { getPlants, Plant } from "../services/plants";

export default function PlantsScreen() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPlants().then((data) => {
      setPlants(data);
      setLoading(false);
    });
  }, []);

  const filteredPlants = plants.filter((plant) => {
    const haystack = [
      plant.name,
      plant.commonName,
      plant.scientificName,
      plant.cultivar,
      plant.group,
      plant.location,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return haystack.includes(search.toLowerCase());
  });

  return (
    <Screen>
      <Text style={styles.title}>Plants</Text>
      <Text style={styles.subtitle}>
        Starter list based on Ida’s garden map. We can correct and expand this
        as we identify every numbered plant.
      </Text>

      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search plants, e.g. clematis, lavender..."
        placeholderTextColor={colors.muted}
        style={styles.search}
      />

      {loading ? <ActivityIndicator /> : null}

      {!loading && filteredPlants.length === 0 ? (
        <Text style={styles.empty}>No plants found.</Text>
      ) : null}

      {filteredPlants.map((plant) => (
        <PlantCard key={plant.id} plant={plant} />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    color: colors.muted,
    fontSize: 15,
    lineHeight: 21,
  },
  search: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.lg,
    color: colors.text,
  },
  empty: {
    color: colors.muted,
  },
});
