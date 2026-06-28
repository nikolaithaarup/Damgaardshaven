import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Screen } from "../components/Screen";
import { colors, radii, spacing } from "../constants/theme";
import { getAllTasks, MonthlyTask, setTaskCompleted } from "../services/tasks";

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

type MonthSection = {
  month: number;
  offset: number;
  title: string;
  data: MonthlyTask[];
};

function wrapMonth(month: number) {
  if (month < 1) return month + 12;
  if (month > 12) return month - 12;
  return month;
}

function getMonthTitle(month: number, offset: number) {
  if (offset === 0) return `${monthNames[month - 1]} · This month`;
  if (offset === -1) return `${monthNames[month - 1]} · Previous month`;
  if (offset === 1) return `${monthNames[month - 1]} · Next month`;
  if (offset < 0) return `${monthNames[month - 1]} · Previous`;
  return `${monthNames[month - 1]} · Upcoming`;
}

function buildVisibleSections(
  tasks: MonthlyTask[],
  currentMonth: number,
): MonthSection[] {
  const offsets = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8];

  return offsets.map((offset) => {
    const month = wrapMonth(currentMonth + offset);

    return {
      month,
      offset,
      title: getMonthTitle(month, offset),
      data: tasks
        .filter((task) => task.month === month)
        .sort((a, b) => {
          const priorityA = a.priority ?? 99;
          const priorityB = b.priority ?? 99;
          return priorityA - priorityB;
        }),
    };
  });
}

export default function TasksScreen() {
  const [tasks, setTasks] = useState<MonthlyTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);
  const [hasJumped, setHasJumped] = useState(false);

  const listRef = useRef<SectionList<MonthlyTask, MonthSection> | null>(null);

  const currentMonth = new Date().getMonth() + 1;
  const currentMonthName = monthNames[currentMonth - 1];

  useEffect(() => {
    getAllTasks().then((data) => {
      setTasks(data);
      setLoading(false);
    });
  }, []);

  const sections = useMemo(
    () => buildVisibleSections(tasks, currentMonth),
    [tasks, currentMonth],
  );

  useEffect(() => {
    if (loading || hasJumped || sections.length === 0) return;

    const timer = setTimeout(() => {
      listRef.current?.scrollToLocation({
        sectionIndex: 4,
        itemIndex: 0,
        viewOffset: 16,
        animated: false,
      });

      setHasJumped(true);
    }, 500);

    return () => clearTimeout(timer);
  }, [loading, hasJumped, sections.length]);

  async function toggleTask(task: MonthlyTask) {
    setBusyTaskId(task.id);

    const nextCompleted = !task.completed;

    setTasks((currentTasks) =>
      currentTasks.map((item) =>
        item.id === task.id
          ? {
              ...item,
              completed: nextCompleted,
              completedAt: nextCompleted ? new Date().toISOString() : null,
            }
          : item,
      ),
    );

    const success = await setTaskCompleted(task.id, nextCompleted);

    if (!success) {
      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item.id === task.id
            ? {
                ...item,
                completed: task.completed,
                completedAt: task.completedAt,
              }
            : item,
        ),
      );
    }

    setBusyTaskId(null);
  }

  if (loading) {
    return (
      <Screen scroll={false} centered>
        <View style={styles.loadingCard}>
          <ActivityIndicator />
          <Text style={styles.loadingText}>Loading garden tasks...</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <SectionList
        ref={listRef}
        style={styles.list}
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.content}
        onScrollToIndexFailed={() => {
          setTimeout(() => {
            listRef.current?.scrollToLocation({
              sectionIndex: 4,
              itemIndex: 0,
              viewOffset: 16,
              animated: false,
            });
          }, 500);
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Tasks</Text>
            <Text style={styles.subtitle}>
              Showing 4 months back and 8 months ahead. Opening at{" "}
              {currentMonthName}.
            </Text>
          </View>
        }
        renderSectionHeader={({ section }) => {
          const completedCount = section.data.filter(
            (task) => task.completed,
          ).length;

          return (
            <View
              style={[
                styles.monthHeader,
                section.offset === 0 && styles.currentMonthHeader,
              ]}
            >
              <Text
                style={[
                  styles.monthTitle,
                  section.offset === 0 && styles.currentMonthTitle,
                ]}
              >
                {section.title}
              </Text>

              <Text
                style={[
                  styles.monthCount,
                  section.offset === 0 && styles.currentMonthCount,
                ]}
              >
                {completedCount}/{section.data.length} done
              </Text>
            </View>
          );
        }}
        renderSectionFooter={({ section }) =>
          section.data.length === 0 ? (
            <View style={styles.emptyMonthCard}>
              <Text style={styles.emptyMonthText}>
                No tasks planned for this month.
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => toggleTask(item)}
            disabled={busyTaskId === item.id}
            style={[
              styles.card,
              item.completed && styles.completedCard,
              busyTaskId === item.id && styles.busyCard,
            ]}
          >
            <View style={styles.cardTopRow}>
              <View style={styles.cardText}>
                <Text
                  style={[
                    styles.plantName,
                    item.completed && styles.completedPlantName,
                  ]}
                >
                  {item.mapNumber ? `#${item.mapNumber} · ` : ""}
                  {item.plantName}
                </Text>

                <Text
                  style={[
                    styles.taskTitle,
                    item.completed && styles.completedTaskTitle,
                  ]}
                >
                  {item.title}
                </Text>
              </View>

              <View
                style={[
                  styles.checkCircle,
                  item.completed && styles.completedCheckCircle,
                ]}
              >
                <Text
                  style={[
                    styles.checkText,
                    item.completed && styles.completedCheckText,
                  ]}
                >
                  {item.completed ? "✓" : ""}
                </Text>
              </View>
            </View>

            {item.description ? (
              <Text
                style={[
                  styles.description,
                  item.completed && styles.completedDescription,
                ]}
              >
                {item.description}
              </Text>
            ) : null}

            {item.completed ? (
              <Text style={styles.doneText}>Completed</Text>
            ) : (
              <Text style={styles.tapHint}>Tap to mark as done</Text>
            )}
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    width: "100%",
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 72,
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
  },
  header: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 34,
    fontWeight: "900",
    color: colors.text,
  },
  subtitle: {
    marginTop: spacing.sm,
    color: colors.muted,
    fontSize: 15,
    lineHeight: 21,
  },
  loadingCard: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: "center",
  },
  loadingText: {
    marginTop: spacing.sm,
    color: colors.muted,
  },
  monthHeader: {
    backgroundColor: colors.cardSoft,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  currentMonthHeader: {
    backgroundColor: colors.greenDark,
    borderColor: colors.greenDark,
  },
  monthTitle: {
    color: colors.text,
    fontWeight: "900",
    fontSize: 18,
    flex: 1,
  },
  currentMonthTitle: {
    color: "#FFFFFF",
  },
  monthCount: {
    color: colors.muted,
    fontWeight: "700",
  },
  currentMonthCount: {
    color: "#E8F5E9",
  },
  emptyMonthCard: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  emptyMonthText: {
    color: colors.muted,
    fontSize: 14,
  },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  completedCard: {
    backgroundColor: colors.greenSoft,
    borderColor: "#77A978",
  },
  busyCard: {
    opacity: 0.65,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  cardText: {
    flex: 1,
  },
  plantName: {
    color: colors.green,
    fontWeight: "800",
    marginBottom: 4,
  },
  completedPlantName: {
    color: "#1F5B2C",
  },
  taskTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  completedTaskTitle: {
    color: "#12381D",
  },
  description: {
    color: colors.muted,
    marginTop: spacing.sm,
    fontSize: 15,
    lineHeight: 21,
  },
  completedDescription: {
    color: "#2E5A37",
  },
  checkCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
  },
  completedCheckCircle: {
    backgroundColor: "#2E7D32",
    borderColor: "#2E7D32",
  },
  checkText: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.card,
  },
  completedCheckText: {
    color: "#FFFFFF",
  },
  tapHint: {
    marginTop: spacing.sm,
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600",
  },
  doneText: {
    marginTop: spacing.sm,
    color: "#1F5B2C",
    fontSize: 13,
    fontWeight: "900",
  },
});
