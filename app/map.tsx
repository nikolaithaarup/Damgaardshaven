import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Screen } from "../components/Screen";
import { colors, spacing } from "../constants/theme";
import {
  createPlant,
  deletePlant,
  getPlants,
  Plant,
  PlantFormInput,
  updatePlant,
} from "../services/plants";

type PlantFormState = {
  id?: string;
  catalogId?: string | null;
  commonName: string;
  scientificName: string;
  cultivar: string;
  nickname: string;
  mapNumber: string;
  group: string;
  location: string;
  watering: string;
  sunlight: string;
  pruningNotes: string;
  fertilizerNotes: string;
  notes: string;
};

const emptyForm: PlantFormState = {
  commonName: "",
  scientificName: "",
  cultivar: "",
  nickname: "",
  mapNumber: "",
  group: "",
  location: "",
  watering: "",
  sunlight: "",
  pruningNotes: "",
  fertilizerNotes: "",
  notes: "",
};

function plantToForm(plant: Plant): PlantFormState {
  return {
    id: plant.id,
    catalogId: plant.catalogId,
    commonName: plant.commonName ?? "",
    scientificName: plant.scientificName ?? "",
    cultivar: plant.cultivar ?? "",
    nickname: plant.name ?? "",
    mapNumber: plant.mapNumber ? String(plant.mapNumber) : "",
    group: plant.group ?? "",
    location: plant.location ?? "",
    watering: plant.watering ?? "",
    sunlight: plant.sunlight ?? "",
    pruningNotes: plant.pruningNotes ?? "",
    fertilizerNotes: plant.fertilizerNotes ?? "",
    notes: plant.notes ?? "",
  };
}

function formToInput(form: PlantFormState): PlantFormInput {
  const parsedMapNumber = Number(form.mapNumber);

  return {
    id: form.id,
    catalogId: form.catalogId,
    commonName: form.commonName,
    scientificName: form.scientificName,
    cultivar: form.cultivar,
    nickname: form.nickname,
    mapNumber: Number.isFinite(parsedMapNumber) ? parsedMapNumber : null,
    group: form.group,
    location: form.location,
    watering: form.watering,
    sunlight: form.sunlight,
    pruningNotes: form.pruningNotes,
    fertilizerNotes: form.fertilizerNotes,
    notes: form.notes,
  };
}

export default function MapScreen() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<PlantFormState>(emptyForm);

  async function loadPlants() {
    setLoading(true);
    const data = await getPlants();
    setPlants(data);
    setLoading(false);
  }

  useEffect(() => {
    loadPlants();
  }, []);

  const sortedPlants = useMemo(() => {
    return [...plants].sort((a, b) => {
      const aNumber = a.mapNumber ?? 9999;
      const bNumber = b.mapNumber ?? 9999;
      return aNumber - bNumber;
    });
  }, [plants]);

  function updateField(field: keyof PlantFormState, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function openAddPlant() {
    setForm(emptyForm);
    setEditorOpen(true);
  }

  function openEditPlant(plant: Plant) {
    setForm(plantToForm(plant));
    setEditorOpen(true);
  }

  function closeEditor() {
    if (saving) return;
    setEditorOpen(false);
  }

  async function savePlant() {
    if (!form.commonName.trim()) {
      Alert.alert("Missing plant name", "Please add at least a plant name.");
      return;
    }

    setSaving(true);

    const input = formToInput(form);
    const success = form.id
      ? await updatePlant(input)
      : await createPlant(input);

    setSaving(false);

    if (!success) {
      Alert.alert("Could not save", "Something went wrong while saving.");
      return;
    }

    setEditorOpen(false);
    await loadPlants();
  }

  function confirmDelete() {
    if (!form.id) return;

    Alert.alert(
      "Delete plant?",
      "This removes the plant from the garden map. The care catalogue entry may remain in the database.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setSaving(true);
            const success = await deletePlant(form.id!);
            setSaving(false);

            if (!success) {
              Alert.alert("Could not delete", "Something went wrong.");
              return;
            }

            setEditorOpen(false);
            await loadPlants();
          },
        },
      ],
    );
  }

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Garden map</Text>
          <Text style={styles.subtitle}>
            Edit the numbered plants from Ida’s map. Add notes, care, watering,
            pruning and location details.
          </Text>
        </View>
      </View>

      <Pressable style={styles.addButton} onPress={openAddPlant}>
        <Text style={styles.addButtonText}>+ Add plant</Text>
      </Pressable>

      <View style={styles.mapPlaceholder}>
        <Text style={styles.mapEmoji}>🗺️🌱</Text>
        <Text style={styles.mapTitle}>Editable garden catalogue</Text>
        <Text style={styles.mapText}>
          Version 0.2: editable list. Later we can turn Ida’s drawing into a
          tappable visual map.
        </Text>
      </View>

      {loading ? <ActivityIndicator /> : null}

      {!loading &&
        sortedPlants.map((plant) => (
          <View key={plant.id} style={styles.row}>
            <Text style={styles.number}>
              {plant.mapNumber ? plant.mapNumber : "—"}
            </Text>

            <View style={styles.rowText}>
              <Text style={styles.name}>{plant.name}</Text>
              <Text style={styles.location}>
                {plant.location ?? "No location yet"}
              </Text>

              {plant.pruningNotes ? (
                <Text numberOfLines={2} style={styles.previewText}>
                  ✂️ {plant.pruningNotes}
                </Text>
              ) : null}
            </View>

            <Pressable
              style={styles.editButton}
              onPress={() => openEditPlant(plant)}
            >
              <Text style={styles.editButtonText}>Edit</Text>
            </Pressable>
          </View>
        ))}

      <Modal
        visible={editorOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeEditor}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <Pressable onPress={closeEditor} disabled={saving}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              {form.id ? "Edit plant" : "Add plant"}
            </Text>

            <Pressable onPress={savePlant} disabled={saving}>
              <Text style={styles.saveText}>
                {saving ? "Saving..." : "Save"}
              </Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            <Section title="Basic info">
              <Field
                label="Map number"
                value={form.mapNumber}
                onChangeText={(value) => updateField("mapNumber", value)}
                keyboardType="number-pad"
                placeholder="e.g. 25"
              />

              <Field
                label="Display name / nickname"
                value={form.nickname}
                onChangeText={(value) => updateField("nickname", value)}
                placeholder="e.g. Clematis by pergola"
              />

              <Field
                label="Plant name"
                value={form.commonName}
                onChangeText={(value) => updateField("commonName", value)}
                placeholder="e.g. Clematis"
              />

              <Field
                label="Scientific name"
                value={form.scientificName}
                onChangeText={(value) => updateField("scientificName", value)}
                placeholder="e.g. Clematis viticella"
              />

              <Field
                label="Cultivar / variety"
                value={form.cultivar}
                onChangeText={(value) => updateField("cultivar", value)}
                placeholder="e.g. Dr Ruppel"
              />

              <Field
                label="Plant group"
                value={form.group}
                onChangeText={(value) => updateField("group", value)}
                placeholder="e.g. Climber, rose, berry bush"
              />

              <Field
                label="Location"
                value={form.location}
                onChangeText={(value) => updateField("location", value)}
                placeholder="e.g. Ida map no. 25 / pergola"
              />
            </Section>

            <Section title="Care">
              <Field
                label="Watering"
                value={form.watering}
                onChangeText={(value) => updateField("watering", value)}
                placeholder="How often? Any special needs?"
                multiline
              />

              <Field
                label="Sunlight"
                value={form.sunlight}
                onChangeText={(value) => updateField("sunlight", value)}
                placeholder="Full sun, partial shade, shade..."
                multiline
              />

              <Field
                label="Pruning"
                value={form.pruningNotes}
                onChangeText={(value) => updateField("pruningNotes", value)}
                placeholder="When and how should it be pruned?"
                multiline
              />

              <Field
                label="Fertiliser / manure"
                value={form.fertilizerNotes}
                onChangeText={(value) => updateField("fertilizerNotes", value)}
                placeholder="Compost, rose feed, ericaceous feed..."
                multiline
              />
            </Section>

            <Section title="Notes">
              <Field
                label="Extra notes"
                value={form.notes}
                onChangeText={(value) => updateField("notes", value)}
                placeholder="Anything Ida/Nikolai should remember?"
                multiline
              />
            </Section>

            {form.id ? (
              <Pressable style={styles.deleteButton} onPress={confirmDelete}>
                <Text style={styles.deleteButtonText}>Delete plant</Text>
              </Pressable>
            ) : null}
          </ScrollView>
        </View>
      </Modal>
    </Screen>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: "default" | "number-pad";
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        multiline={multiline}
        keyboardType={keyboardType ?? "default"}
        style={[styles.input, multiline && styles.multilineInput]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.sm,
    color: colors.muted,
    fontSize: 15,
    lineHeight: 21,
  },
  addButton: {
    backgroundColor: colors.greenDark,
    borderRadius: 18,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 17,
  },
  mapPlaceholder: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 24,
    padding: spacing.lg,
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  mapEmoji: {
    fontSize: 42,
  },
  mapTitle: {
    marginTop: spacing.sm,
    fontSize: 20,
    fontWeight: "900",
    color: colors.text,
  },
  mapText: {
    marginTop: spacing.sm,
    color: colors.muted,
    textAlign: "center",
    lineHeight: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  number: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.cardSoft,
    textAlign: "center",
    textAlignVertical: "center",
    lineHeight: 42,
    fontWeight: "900",
    color: colors.greenDark,
    marginRight: spacing.md,
  },
  rowText: {
    flex: 1,
  },
  name: {
    color: colors.text,
    fontWeight: "800",
    fontSize: 16,
  },
  location: {
    color: colors.muted,
    marginTop: 2,
  },
  previewText: {
    marginTop: 6,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  editButton: {
    backgroundColor: "#DDEBD8",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
    marginLeft: spacing.sm,
  },
  editButtonText: {
    color: colors.greenDark,
    fontWeight: "900",
  },
  modalRoot: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    paddingTop: 18,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    backgroundColor: colors.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cancelText: {
    color: colors.muted,
    fontWeight: "700",
    fontSize: 16,
  },
  modalTitle: {
    color: colors.text,
    fontWeight: "900",
    fontSize: 18,
  },
  saveText: {
    color: colors.greenDark,
    fontWeight: "900",
    fontSize: 16,
  },
  modalContent: {
    padding: spacing.lg,
    paddingBottom: 80,
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  section: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
    marginBottom: spacing.md,
  },
  field: {
    marginBottom: spacing.md,
  },
  fieldLabel: {
    color: colors.greenDark,
    fontWeight: "800",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
    fontSize: 15,
  },
  multilineInput: {
    minHeight: 96,
    textAlignVertical: "top",
  },
  deleteButton: {
    backgroundColor: "#FCE4E4",
    borderColor: "#E0A0A0",
    borderWidth: 1,
    borderRadius: 18,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.md,
  },
  deleteButtonText: {
    color: "#9B1C1C",
    fontWeight: "900",
    fontSize: 16,
  },
});
