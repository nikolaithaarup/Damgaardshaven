import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Screen } from "../components/Screen";
import { colors, spacing } from "../constants/theme";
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

type MonthGroup = {
  month: number;
  offset: number;
  title: string;
  tasks: MonthlyTask[];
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

function buildVisibleMonthGroups(
  tasks: MonthlyTask[],
  currentMonth: number,
): MonthGroup[] {
  const offsets = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8];

  return offsets.map((offset) => {
    const month = wrapMonth(currentMonth + offset);

    return {
      month,
      offset,
      title: getMonthTitle(month, offset),
      tasks: tasks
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

  const scrollRef = useRef<ScrollView | null>(null);
  const hasJumpedRef = useRef(false);

  const currentMonth = new Date().getMonth() + 1;
  const currentMonthName = monthNames[currentMonth - 1];

  useEffect(() => {
    getAllTasks().then((data) => {
      setTasks(data);
      setLoading(false);
    });
  }, []);

  const groups = useMemo(
    () => buildVisibleMonthGroups(tasks, currentMonth),
    [tasks, currentMonth],
  );

  const jumpToCurrentMonth = useCallback((y: number) => {
    if (hasJumpedRef.current) return;

    hasJumpedRef.current = true;

    setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: Math.max(y - 12, 0),
        animated: false,
      });
    }, 250);
  }, []);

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

  return (
    <Screen scroll={false}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Tasks</Text>
          <Text style={styles.subtitle}>
            Showing 4 months back and 8 months ahead. Starting at{" "}
            {currentMonthName}.
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator />
            <Text style={styles.loadingText}>Loading garden tasks...</Text>
          </View>
        ) : null}

        {!loading &&
          groups.map((group) => {
            const completedCount = group.tasks.filter(
              (task) => task.completed,
            ).length;

            return (
              <View
                key={`${group.month}-${group.offset}`}
                style={styles.monthSection}
                onLayout={(event) => {
                  if (group.offset === 0) {
                    jumpToCurrentMonth(event.nativeEvent.layout.y);
                  }
                }}
              >
                <View
                  style={[
                    styles.monthHeader,
                    group.offset === 0 && styles.currentMonthHeader,
                  ]}
                >
                  <Text
                    style={[
                      styles.monthTitle,
                      group.offset === 0 && styles.currentMonthTitle,
                    ]}
                  >
                    {group.title}
                  </Text>

                  <Text
                    style={[
                      styles.monthCount,
                      group.offset === 0 && styles.currentMonthCount,
                    ]}
                  >
                    {completedCount}/{group.tasks.length} done
                  </Text>
                </View>

                {group.tasks.length === 0 ? (
                  <View style={styles.emptyMonthCard}>
                    <Text style={styles.emptyMonthText}>
                      No tasks planned for this month.
                    </Text>
                  </View>
                ) : null}

                {group.tasks.map((task) => (
                  <Pressable
                    key={task.id}
                    onPress={() => toggleTask(task)}
                    disabled={busyTaskId === task.id}
                    style={[
                      styles.card,
                      task.completed && styles.completedCard,
                      busyTaskId === task.id && styles.busyCard,
                    ]}
                  >
                    <View style={styles.cardTopRow}>
                      <View style={styles.cardText}>
                        <Text
                          style={[
                            styles.plantName,
                            task.completed && styles.completedPlantName,
                          ]}
                        >
                          {task.plantName}
                        </Text>

                        <Text
                          style={[
                            styles.taskTitle,
                            task.completed && styles.completedTaskTitle,
                          ]}
                        >
                          {task.title}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.checkCircle,
                          task.completed && styles.completedCheckCircle,
                        ]}
                      >
                        <Text
                          style={[
                            styles.checkText,
                            task.completed && styles.completedCheckText,
                          ]}
                        >
                          {task.completed ? "✓" : ""}
                        </Text>
                      </View>
                    </View>

                    {task.description ? (
                      <Text
                        style={[
                          styles.description,
                          task.completed && styles.completedDescription,
                        ]}
                      >
                        {task.description}
                      </Text>
                    ) : null}

                    {task.completed ? (
                      <Text style={styles.doneText}>Completed</Text>
                    ) : (
                      <Text style={styles.tapHint}>Tap to mark as done</Text>
                    )}
                  </Pressable>
                ))}
              </View>
            );
          })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 64,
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
    borderRadius: 18,
    padding: spacing.lg,
    alignItems: "center",
  },
  loadingText: {
    marginTop: spacing.sm,
    color: colors.muted,
  },
  monthSection: {
    marginBottom: spacing.xl,
  },
  monthHeader: {
    backgroundColor: colors.cardSoft,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: spacing.md,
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
    borderRadius: 16,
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
    borderRadius: 18,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  completedCard: {
    backgroundColor: "#DDEBD8",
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
