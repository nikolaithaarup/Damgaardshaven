import { supabase } from "../lib/supabase";

export type Garden = {
  id: string;
  name: string;
  created_at: string;
};

export async function getGardens(): Promise<Garden[]> {
  const { data, error } = await supabase
    .from("gardens")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("getGardens error:", error);
    return [];
  }

  return data ?? [];
}
