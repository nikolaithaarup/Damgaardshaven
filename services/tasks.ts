import { supabase } from "../lib/supabase";

export type MonthlyTask = {
  id: string;
  month: number;
  title: string;
  description?: string | null;
  priority?: number | null;
  plantName: string;
  completed: boolean;
  completedAt?: string | null;
};

function buildPlantName(commonName?: string | null, cultivar?: string | null) {
  if (!commonName) return "Plant";
  if (!cultivar) return commonName;
  return `${commonName} '${cultivar}'`;
}

async function getCatalogById() {
  const { data: catalog, error } = await supabase
    .from("plant_catalog")
    .select("*");

  if (error) {
    console.error("getCatalogById error:", error);
    return new Map<string, any>();
  }

  return new Map((catalog ?? []).map((item: any) => [item.id, item]));
}

async function getCompletionsByTaskId() {
  const { data: completions, error } = await supabase
    .from("task_completions")
    .select("*");

  if (error) {
    console.error("getCompletionsByTaskId error:", error);
    return new Map<string, any>();
  }

  return new Map((completions ?? []).map((item: any) => [item.task_id, item]));
}

function mapTask(
  task: any,
  catalogById: Map<string, any>,
  completionsByTaskId: Map<string, any>,
): MonthlyTask {
  const catalogItem = catalogById.get(task.catalog_id);
  const completion = completionsByTaskId.get(task.id);

  return {
    id: task.id,
    month: task.month,
    title: task.title,
    description: task.description,
    priority: task.priority,
    plantName: buildPlantName(catalogItem?.common_name, catalogItem?.cultivar),
    completed: completion?.completed === true,
    completedAt: completion?.completed_at ?? null,
  };
}

export async function getMonthlyTasks(
  month = new Date().getMonth() + 1,
): Promise<MonthlyTask[]> {
  const { data: tasks, error: taskError } = await supabase
    .from("monthly_tasks")
    .select("*")
    .eq("month", month)
    .order("priority", { ascending: true });

  if (taskError) {
    console.error("getMonthlyTasks error:", taskError);
    return [];
  }

  const [catalogById, completionsByTaskId] = await Promise.all([
    getCatalogById(),
    getCompletionsByTaskId(),
  ]);

  return (tasks ?? []).map((task: any) =>
    mapTask(task, catalogById, completionsByTaskId),
  );
}

export async function getAllTasks(): Promise<MonthlyTask[]> {
  const { data: tasks, error: taskError } = await supabase
    .from("monthly_tasks")
    .select("*")
    .order("month", { ascending: true })
    .order("priority", { ascending: true });

  if (taskError) {
    console.error("getAllTasks error:", taskError);
    return [];
  }

  const [catalogById, completionsByTaskId] = await Promise.all([
    getCatalogById(),
    getCompletionsByTaskId(),
  ]);

  return (tasks ?? []).map((task: any) =>
    mapTask(task, catalogById, completionsByTaskId),
  );
}

export async function setTaskCompleted(taskId: string, completed: boolean) {
  if (completed) {
    const { error } = await supabase.from("task_completions").upsert(
      {
        task_id: taskId,
        completed: true,
        completed_at: new Date().toISOString(),
      },
      {
        onConflict: "task_id",
      },
    );

    if (error) {
      console.error("setTaskCompleted true error:", error);
      return false;
    }

    return true;
  }

  const { error } = await supabase
    .from("task_completions")
    .delete()
    .eq("task_id", taskId);

  if (error) {
    console.error("setTaskCompleted false error:", error);
    return false;
  }

  return true;
}
