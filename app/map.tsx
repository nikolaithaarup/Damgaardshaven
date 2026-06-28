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
import { colors, radii, spacing } from "../constants/theme";
import {
  createPlant,
  deletePlant,
  getPlants,
  Plant,
  PlantFormInput,
  updatePlant,
} from "../services/plants";
import {
  createPlantTask,
  deletePlantTask,
  getAllTasks,
  MonthlyTask,
} from "../services/tasks";

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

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

type TaskFormState = {
  month: number;
  title: string;
  description: string;
  priority: string;
  taskType: string;
};

const emptyPlantForm: PlantFormState = {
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

const emptyTaskForm: TaskFormState = {
  month: new Date().getMonth() + 1,
  title: "",
  description: "",
  priority: "2",
  taskType: "care",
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
  const [tasks, setTasks] = useState<MonthlyTask[]>([]);
  const [loading, setLoading] = useState(true);

  const [plantEditorOpen, setPlantEditorOpen] = useState(false);
  const [taskEditorOpen, setTaskEditorOpen] = useState(false);

  const [saving, setSaving] = useState(false);
  const [plantForm, setPlantForm] = useState<PlantFormState>(emptyPlantForm);
  const [taskForm, setTaskForm] = useState<TaskFormState>(emptyTaskForm);
  const [taskMonthOpen, setTaskMonthOpen] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState<Plant | null>(null);

  async function loadData() {
    setLoading(true);
    const [plantData, taskData] = await Promise.all([
      getPlants(),
      getAllTasks(),
    ]);
    setPlants(plantData);
    setTasks(taskData);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const sortedPlants = useMemo(() => {
    return [...plants].sort((a, b) => {
      const aNumber = a.mapNumber ?? 9999;
      const bNumber = b.mapNumber ?? 9999;
      return aNumber - bNumber;
    });
  }, [plants]);

  function tasksForPlant(plantId: string) {
    return tasks
      .filter((task) => task.plantInstanceId === plantId)
      .sort((a, b) => {
        if (a.month !== b.month) return a.month - b.month;
        return (a.priority ?? 99) - (b.priority ?? 99);
      });
  }

  function updatePlantField(field: keyof PlantFormState, value: string) {
    setPlantForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateTaskField(field: keyof TaskFormState, value: string | number) {
    setTaskForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function openAddPlant() {
    setPlantForm(emptyPlantForm);
    setPlantEditorOpen(true);
  }

  function openEditPlant(plant: Plant) {
    setPlantForm(plantToForm(plant));
    setPlantEditorOpen(true);
  }

  function openTaskEditor(plant: Plant) {
    setSelectedPlant(plant);
    setTaskForm(emptyTaskForm);
    setTaskMonthOpen(false);
    setTaskEditorOpen(true);
  }

  async function savePlant() {
    if (!plantForm.commonName.trim()) {
      Alert.alert("Missing plant name", "Please add at least a plant name.");
      return;
    }

    setSaving(true);

    const input = formToInput(plantForm);
    const success = plantForm.id
      ? await updatePlant(input)
      : await createPlant(input);

    setSaving(false);

    if (!success) {
      Alert.alert("Could not save", "Something went wrong while saving.");
      return;
    }

    setPlantEditorOpen(false);
    await loadData();
  }

  async function saveTask() {
    if (!selectedPlant) return;

    if (!taskForm.title.trim()) {
      Alert.alert("Missing task title", "Please add what the task is.");
      return;
    }

    setSaving(true);

    const parsedPriority = Number(taskForm.priority);

    const success = await createPlantTask({
      plantInstanceId: selectedPlant.id,
      catalogId: selectedPlant.catalogId,
      month: taskForm.month,
      title: taskForm.title,
      description: taskForm.description,
      priority: Number.isFinite(parsedPriority) ? parsedPriority : 2,
      taskType: taskForm.taskType,
    });

    setSaving(false);

    if (!success) {
      Alert.alert("Could not add task", "Something went wrong while saving.");
      return;
    }

    setTaskForm(emptyTaskForm);
    await loadData();
  }

  function confirmDeletePlant() {
    if (!plantForm.id) return;

    Alert.alert(
      "Delete plant?",
      "This removes the plant from the garden map. Its tasks will also disappear.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setSaving(true);
            const success = await deletePlant(plantForm.id!);
            setSaving(false);

            if (!success) {
              Alert.alert("Could not delete", "Something went wrong.");
              return;
            }

            setPlantEditorOpen(false);
            await loadData();
          },
        },
      ],
    );
  }

  function confirmDeleteTask(taskId: string) {
    Alert.alert("Delete task?", "This removes the task from the yearly plan.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setSaving(true);
          const success = await deletePlantTask(taskId);
          setSaving(false);

          if (!success) {
            Alert.alert("Could not delete task", "Something went wrong.");
            return;
          }

          await loadData();
        },
      },
    ]);
  }

  const selectedPlantTasks = selectedPlant
    ? tasksForPlant(selectedPlant.id)
    : [];

  return (
    <Screen>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Garden map</Text>
        <Text style={styles.subtitle}>
          Edit plants and add plant-specific yearly tasks.
        </Text>
      </View>

      <Pressable style={styles.addButton} onPress={openAddPlant}>
        <Text style={styles.addButtonText}>+ Add plant</Text>
      </Pressable>

      {loading ? <ActivityIndicator /> : null}

      {!loading &&
        sortedPlants.map((plant) => {
          const plantTasks = tasksForPlant(plant.id);

          return (
            <View key={plant.id} style={styles.row}>
              <Text style={styles.number}>
                {plant.mapNumber ? plant.mapNumber : "—"}
              </Text>

              <View style={styles.rowText}>
                <Text style={styles.name}>{plant.name}</Text>
                <Text style={styles.location}>
                  {plant.location ?? "No location yet"}
                </Text>
                <Text style={styles.taskCount}>
                  {plantTasks.length} yearly task
                  {plantTasks.length === 1 ? "" : "s"}
                </Text>
              </View>

              <View style={styles.rowButtons}>
                <Pressable
                  style={styles.taskButton}
                  onPress={() => openTaskEditor(plant)}
                >
                  <Text style={styles.taskButtonText}>Task</Text>
                </Pressable>

                <Pressable
                  style={styles.editButton}
                  onPress={() => openEditPlant(plant)}
                >
                  <Text style={styles.editButtonText}>Edit</Text>
                </Pressable>
              </View>
            </View>
          );
        })}

      <Modal
        visible={plantEditorOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setPlantEditorOpen(false)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <Pressable
              onPress={() => setPlantEditorOpen(false)}
              disabled={saving}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>

            <Text style={styles.modalTitle}>
              {plantForm.id ? "Edit plant" : "Add plant"}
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
                value={plantForm.mapNumber}
                onChangeText={(value) => updatePlantField("mapNumber", value)}
                keyboardType="number-pad"
                placeholder="e.g. 25"
              />

              <Field
                label="Display name"
                value={plantForm.nickname}
                onChangeText={(value) => updatePlantField("nickname", value)}
                placeholder="e.g. Clematis by pergola"
              />

              <Field
                label="Plant name"
                value={plantForm.commonName}
                onChangeText={(value) => updatePlantField("commonName", value)}
                placeholder="e.g. Clematis"
              />

              <Field
                label="Scientific name"
                value={plantForm.scientificName}
                onChangeText={(value) =>
                  updatePlantField("scientificName", value)
                }
                placeholder="e.g. Clematis viticella"
              />

              <Field
                label="Cultivar / variety"
                value={plantForm.cultivar}
                onChangeText={(value) => updatePlantField("cultivar", value)}
                placeholder="e.g. Dr Ruppel"
              />

              <Field
                label="Plant group"
                value={plantForm.group}
                onChangeText={(value) => updatePlantField("group", value)}
                placeholder="e.g. Climber, rose, berry bush"
              />

              <Field
                label="Location"
                value={plantForm.location}
                onChangeText={(value) => updatePlantField("location", value)}
                placeholder="e.g. Ida map no. 25 / pergola"
              />
            </Section>

            <Section title="Care info">
              <Field
                label="Watering"
                value={plantForm.watering}
                onChangeText={(value) => updatePlantField("watering", value)}
                multiline
              />

              <Field
                label="Sunlight"
                value={plantForm.sunlight}
                onChangeText={(value) => updatePlantField("sunlight", value)}
                multiline
              />

              <Field
                label="Pruning"
                value={plantForm.pruningNotes}
                onChangeText={(value) =>
                  updatePlantField("pruningNotes", value)
                }
                multiline
              />

              <Field
                label="Fertiliser / manure"
                value={plantForm.fertilizerNotes}
                onChangeText={(value) =>
                  updatePlantField("fertilizerNotes", value)
                }
                multiline
              />
            </Section>

            <Section title="Notes">
              <Field
                label="Extra notes"
                value={plantForm.notes}
                onChangeText={(value) => updatePlantField("notes", value)}
                multiline
              />
            </Section>

            {plantForm.id ? (
              <Pressable
                style={styles.deleteButton}
                onPress={confirmDeletePlant}
              >
                <Text style={styles.deleteButtonText}>Delete plant</Text>
              </Pressable>
            ) : null}
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={taskEditorOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setTaskEditorOpen(false)}
      >
        <View style={styles.modalRoot}>
          <View style={styles.modalHeader}>
            <Pressable
              onPress={() => setTaskEditorOpen(false)}
              disabled={saving}
            >
              <Text style={styles.cancelText}>Close</Text>
            </Pressable>

            <Text style={styles.modalTitle}>Plant tasks</Text>

            <Pressable onPress={saveTask} disabled={saving}>
              <Text style={styles.saveText}>
                {saving ? "Saving..." : "Add"}
              </Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            {selectedPlant ? (
              <View style={styles.taskHero}>
                <Text style={styles.taskHeroNumber}>
                  #{selectedPlant.mapNumber ?? "—"}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.taskHeroTitle}>{selectedPlant.name}</Text>
                  <Text style={styles.taskHeroSubtitle}>
                    Add as many yearly tasks as this plant needs.
                  </Text>
                </View>
              </View>
            ) : null}

            <Section title="Add new task">
              <Text style={styles.fieldLabel}>Month</Text>

              <Pressable
                style={styles.monthDropdownButton}
                onPress={() => setTaskMonthOpen((open) => !open)}
              >
                <Text style={styles.monthDropdownText}>
                  {monthNames[taskForm.month - 1]}
                </Text>
                <Text style={styles.monthDropdownChevron}>⌄</Text>
              </Pressable>

              {taskMonthOpen ? (
                <View style={styles.monthGrid}>
                  {monthNames.map((monthName, index) => {
                    const month = index + 1;
                    const selected = taskForm.month === month;

                    return (
                      <Pressable
                        key={monthName}
                        style={[
                          styles.monthOption,
                          selected && styles.monthOptionSelected,
                        ]}
                        onPress={() => {
                          updateTaskField("month", month);
                          setTaskMonthOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.monthOptionText,
                            selected && styles.monthOptionTextSelected,
                          ]}
                        >
                          {monthName}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}

              <Field
                label="Task title"
                value={taskForm.title}
                onChangeText={(value) => updateTaskField("title", value)}
                placeholder="e.g. Prune after flowering"
              />

              <Field
                label="What does it entail?"
                value={taskForm.description}
                onChangeText={(value) => updateTaskField("description", value)}
                placeholder="Describe exactly what to do."
                multiline
              />

              <Field
                label="Priority"
                value={taskForm.priority}
                onChangeText={(value) => updateTaskField("priority", value)}
                placeholder="1 = important, 3 = low"
                keyboardType="number-pad"
              />

              <Field
                label="Task type"
                value={taskForm.taskType}
                onChangeText={(value) => updateTaskField("taskType", value)}
                placeholder="care, pruning, watering, feeding..."
              />
            </Section>

            <Section title="Existing tasks for this plant">
              {selectedPlantTasks.length === 0 ? (
                <Text style={styles.emptyTaskText}>
                  No yearly tasks added yet.
                </Text>
              ) : null}

              {selectedPlantTasks.map((task) => (
                <View key={task.id} style={styles.existingTask}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.existingTaskMonth}>
                      {monthNames[task.month - 1]}
                    </Text>
                    <Text style={styles.existingTaskTitle}>{task.title}</Text>
                    {task.description ? (
                      <Text style={styles.existingTaskDescription}>
                        {task.description}
                      </Text>
                    ) : null}
                  </View>

                  <Pressable
                    style={styles.deleteTaskButton}
                    onPress={() => confirmDeleteTask(task.id)}
                  >
                    <Text style={styles.deleteTaskButtonText}>Delete</Text>
                  </Pressable>
                </View>
              ))}
            </Section>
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
    borderRadius: radii.lg,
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  number: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.cardWarm,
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
    fontWeight: "900",
    fontSize: 16,
  },
  location: {
    color: colors.muted,
    marginTop: 2,
  },
  taskCount: {
    color: colors.green,
    fontWeight: "700",
    marginTop: 4,
    fontSize: 13,
  },
  rowButtons: {
    gap: spacing.xs,
    alignItems: "flex-end",
  },
  taskButton: {
    backgroundColor: colors.greenDark,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
  },
  taskButtonText: {
    color: "#FFFFFF",
    fontWeight: "900",
  },
  editButton: {
    backgroundColor: colors.greenSoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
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
    borderRadius: radii.lg,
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
    borderRadius: radii.md,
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
    borderRadius: radii.lg,
    padding: spacing.md,
    alignItems: "center",
    marginTop: spacing.md,
  },
  deleteButtonText: {
    color: colors.danger,
    fontWeight: "900",
    fontSize: 16,
  },
  taskHero: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.cardWarm,
    borderColor: "#EED38D",
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  taskHeroNumber: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.card,
    textAlign: "center",
    textAlignVertical: "center",
    lineHeight: 52,
    color: colors.greenDark,
    fontWeight: "900",
    marginRight: spacing.md,
  },
  taskHeroTitle: {
    color: colors.text,
    fontWeight: "900",
    fontSize: 18,
  },
  taskHeroSubtitle: {
    color: colors.muted,
    marginTop: 4,
    lineHeight: 20,
  },
  monthDropdownButton: {
    backgroundColor: "#FFFFFF",
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  monthDropdownText: {
    color: colors.text,
    fontWeight: "800",
  },
  monthDropdownChevron: {
    color: colors.greenDark,
    fontSize: 20,
    fontWeight: "900",
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  monthOption: {
    width: "31%",
    backgroundColor: colors.cardSoft,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingVertical: spacing.sm,
    alignItems: "center",
  },
  monthOptionSelected: {
    backgroundColor: colors.greenDark,
    borderColor: colors.greenDark,
  },
  monthOptionText: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 13,
  },
  monthOptionTextSelected: {
    color: "#FFFFFF",
  },
  emptyTaskText: {
    color: colors.muted,
    lineHeight: 21,
  },
  existingTask: {
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  existingTaskMonth: {
    color: colors.green,
    fontWeight: "900",
    marginBottom: 4,
  },
  existingTaskTitle: {
    color: colors.text,
    fontWeight: "900",
  },
  existingTaskDescription: {
    color: colors.muted,
    marginTop: 4,
    lineHeight: 19,
  },
  deleteTaskButton: {
    backgroundColor: "#FCE4E4",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 999,
  },
  deleteTaskButtonText: {
    color: colors.danger,
    fontWeight: "900",
  },
});
