import { supabase } from "../lib/supabase";

export type MonthlyTask = {
  id: string;
  plantInstanceId?: string | null;
  catalogId?: string | null;
  month: number;
  title: string;
  description?: string | null;
  priority?: number | null;
  taskType?: string | null;
  plantName: string;
  mapNumber?: number | null;
  completed: boolean;
  completedAt?: string | null;
};

export type PlantTaskInput = {
  plantInstanceId: string;
  catalogId?: string | null;
  month: number;
  title: string;
  description?: string | null;
  priority?: number | null;
  taskType?: string | null;
};

function cleanText(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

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

async function getPlantInstancesById() {
  const { data: instances, error } = await supabase
    .from("plant_instances")
    .select("*");

  if (error) {
    console.error("getPlantInstancesById error:", error);
    return new Map<string, any>();
  }

  return new Map((instances ?? []).map((item: any) => [item.id, item]));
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
  plantInstancesById: Map<string, any>,
  completionsByTaskId: Map<string, any>,
): MonthlyTask {
  const plantInstance = task.plant_instance_id
    ? plantInstancesById.get(task.plant_instance_id)
    : null;

  const catalogId = task.catalog_id ?? plantInstance?.catalog_id ?? null;
  const catalogItem = catalogId ? catalogById.get(catalogId) : null;
  const completion = completionsByTaskId.get(task.id);

  const plantName =
    plantInstance?.nickname ||
    buildPlantName(catalogItem?.common_name, catalogItem?.cultivar);

  return {
    id: task.id,
    plantInstanceId: task.plant_instance_id ?? null,
    catalogId,
    month: task.month,
    title: task.title,
    description: task.description,
    priority: task.priority,
    taskType: task.task_type ?? null,
    plantName,
    mapNumber: plantInstance?.map_number ?? null,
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

  const [catalogById, plantInstancesById, completionsByTaskId] =
    await Promise.all([
      getCatalogById(),
      getPlantInstancesById(),
      getCompletionsByTaskId(),
    ]);

  return (tasks ?? []).map((task: any) =>
    mapTask(task, catalogById, plantInstancesById, completionsByTaskId),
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

  const [catalogById, plantInstancesById, completionsByTaskId] =
    await Promise.all([
      getCatalogById(),
      getPlantInstancesById(),
      getCompletionsByTaskId(),
    ]);

  return (tasks ?? []).map((task: any) =>
    mapTask(task, catalogById, plantInstancesById, completionsByTaskId),
  );
}

export async function getTasksForPlant(
  plantInstanceId: string,
): Promise<MonthlyTask[]> {
  const { data: tasks, error: taskError } = await supabase
    .from("monthly_tasks")
    .select("*")
    .eq("plant_instance_id", plantInstanceId)
    .order("month", { ascending: true })
    .order("priority", { ascending: true });

  if (taskError) {
    console.error("getTasksForPlant error:", taskError);
    return [];
  }

  const [catalogById, plantInstancesById, completionsByTaskId] =
    await Promise.all([
      getCatalogById(),
      getPlantInstancesById(),
      getCompletionsByTaskId(),
    ]);

  return (tasks ?? []).map((task: any) =>
    mapTask(task, catalogById, plantInstancesById, completionsByTaskId),
  );
}

export async function createPlantTask(input: PlantTaskInput) {
  const { error } = await supabase.from("monthly_tasks").insert({
    plant_instance_id: input.plantInstanceId,
    catalog_id: input.catalogId ?? null,
    month: input.month,
    title: cleanText(input.title) ?? "Garden task",
    description: cleanText(input.description),
    priority: input.priority ?? 2,
    task_type: cleanText(input.taskType) ?? "care",
  });

  if (error) {
    console.error("createPlantTask error:", error);
    return false;
  }

  return true;
}

export async function deletePlantTask(taskId: string) {
  const { error } = await supabase
    .from("monthly_tasks")
    .delete()
    .eq("id", taskId);

  if (error) {
    console.error("deletePlantTask error:", error);
    return false;
  }

  return true;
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
