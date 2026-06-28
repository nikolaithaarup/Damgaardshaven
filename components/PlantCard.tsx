import { StyleSheet, Text, View } from "react-native";
import { colors, radii, spacing } from "../constants/theme";
import { Plant } from "../services/plants";

type PlantCardProps = {
  plant: Plant;
};

export function PlantCard({ plant }: PlantCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.mapNumber}>
          {plant.mapNumber ? `#${plant.mapNumber}` : "—"}
        </Text>

        <View style={styles.titleBlock}>
          <Text style={styles.name}>{plant.name}</Text>
          {plant.scientificName ? (
            <Text style={styles.scientific}>{plant.scientificName}</Text>
          ) : null}
        </View>
      </View>

      {plant.group ? <Text style={styles.badge}>{plant.group}</Text> : null}

      <View style={styles.infoBlock}>
        {plant.location ? (
          <Text style={styles.line}>📍 {plant.location}</Text>
        ) : null}
        {plant.sunlight ? (
          <Text style={styles.line}>☀️ {plant.sunlight}</Text>
        ) : null}
        {plant.watering ? (
          <Text style={styles.line}>💧 {plant.watering}</Text>
        ) : null}
        {plant.pruningNotes ? (
          <Text style={styles.line}>✂️ {plant.pruningNotes}</Text>
        ) : null}
        {plant.fertilizerNotes ? (
          <Text style={styles.line}>🧺 {plant.fertilizerNotes}</Text>
        ) : null}
      </View>

      {plant.notes ? <Text style={styles.notes}>📝 {plant.notes}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  mapNumber: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.cardWarm,
    borderColor: "#F1D89A",
    borderWidth: 1,
    textAlign: "center",
    textAlignVertical: "center",
    lineHeight: 50,
    fontWeight: "900",
    color: colors.greenDark,
    marginRight: spacing.md,
  },
  titleBlock: {
    flex: 1,
  },
  name: {
    fontSize: 19,
    fontWeight: "900",
    color: colors.text,
  },
  scientific: {
    marginTop: 2,
    fontSize: 13,
    fontStyle: "italic",
    color: colors.muted,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: colors.greenSoft,
    color: colors.greenDark,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: spacing.sm,
    fontSize: 13,
    fontWeight: "800",
  },
  infoBlock: {
    gap: 6,
  },
  line: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  notes: {
    color: colors.warning,
    backgroundColor: "#FFF5D8",
    borderRadius: radii.sm,
    padding: spacing.sm,
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.md,
    fontWeight: "600",
  },
});
