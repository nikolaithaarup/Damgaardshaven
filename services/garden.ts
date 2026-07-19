import { supabase } from "../lib/supabase";

export async function getGardens() {
  const { data, error } = await supabase.from("gardens").select("*");

  if (error) {
    console.error(error);
    return [];
  }

  return data;
}
