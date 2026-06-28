import { StyleSheet, Text, View } from "react-native";
import { colors, spacing } from "../constants/theme";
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

      {plant.location ? (
        <Text style={styles.line}>📍 {plant.location}</Text>
      ) : null}

      {plant.watering ? (
        <Text style={styles.line}>💧 {plant.watering}</Text>
      ) : null}

      {plant.sunlight ? (
        <Text style={styles.line}>☀️ {plant.sunlight}</Text>
      ) : null}

      {plant.pruningNotes ? (
        <Text style={styles.line}>✂️ {plant.pruningNotes}</Text>
      ) : null}

      {plant.fertilizerNotes ? (
        <Text style={styles.line}>🧺 {plant.fertilizerNotes}</Text>
      ) : null}

      {plant.notes ? <Text style={styles.notes}>{plant.notes}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  mapNumber: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.cardSoft,
    textAlign: "center",
    textAlignVertical: "center",
    lineHeight: 46,
    fontWeight: "800",
    color: colors.greenDark,
    marginRight: spacing.md,
  },
  titleBlock: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: "800",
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
    backgroundColor: "#DDEBD8",
    color: colors.greenDark,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: spacing.sm,
    fontSize: 13,
    fontWeight: "700",
  },
  line: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  notes: {
    color: colors.warning,
    fontSize: 14,
    lineHeight: 20,
    marginTop: spacing.sm,
    fontWeight: "600",
  },
});
