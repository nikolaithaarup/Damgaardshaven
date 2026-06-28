import { supabase } from "../lib/supabase";

export type Plant = {
  id: string;
  catalogId?: string | null;
  name: string;
  commonName: string;
  scientificName?: string | null;
  cultivar?: string | null;
  mapNumber?: number | null;
  group?: string | null;
  location?: string | null;
  notes?: string | null;
  watering?: string | null;
  sunlight?: string | null;
  pruningNotes?: string | null;
  fertilizerNotes?: string | null;
};

export type PlantFormInput = {
  id?: string;
  catalogId?: string | null;
  commonName: string;
  scientificName?: string | null;
  cultivar?: string | null;
  nickname?: string | null;
  mapNumber?: number | null;
  group?: string | null;
  location?: string | null;
  notes?: string | null;
  watering?: string | null;
  sunlight?: string | null;
  pruningNotes?: string | null;
  fertilizerNotes?: string | null;
};

function cleanText(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function buildPlantName(commonName?: string | null, cultivar?: string | null) {
  if (!commonName) return "Unnamed plant";
  if (!cultivar) return commonName;
  return `${commonName} '${cultivar}'`;
}

async function getDefaultGardenId() {
  const { data, error } = await supabase
    .from("gardens")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .single();

  if (error) {
    console.error("getDefaultGardenId error:", error);
    return null;
  }

  return data?.id ?? null;
}

export async function getPlants(): Promise<Plant[]> {
  const { data: instances, error: instanceError } = await supabase
    .from("plant_instances")
    .select("*")
    .order("map_number", { ascending: true });

  if (instanceError) {
    console.error("getPlants plant_instances error:", instanceError);
    return [];
  }

  const { data: catalog, error: catalogError } = await supabase
    .from("plant_catalog")
    .select("*");

  if (catalogError) {
    console.error("getPlants plant_catalog error:", catalogError);
    return [];
  }

  const catalogById = new Map(
    (catalog ?? []).map((item: any) => [item.id, item]),
  );

  return (instances ?? []).map((row: any) => {
    const catalogItem = catalogById.get(row.catalog_id);

    const commonName =
      catalogItem?.common_name ?? row.nickname ?? "Unnamed plant";

    const cultivar = catalogItem?.cultivar ?? null;

    return {
      id: row.id,
      catalogId: row.catalog_id,
      name: row.nickname || buildPlantName(commonName, cultivar),
      commonName,
      scientificName: catalogItem?.scientific_name ?? null,
      cultivar,
      mapNumber: row.map_number ?? null,
      group: row.plant_group ?? null,
      location: row.location_description ?? null,
      notes: row.notes ?? null,
      watering: catalogItem?.watering ?? null,
      sunlight: catalogItem?.sunlight ?? null,
      pruningNotes: catalogItem?.pruning_notes ?? null,
      fertilizerNotes: catalogItem?.fertilizer_notes ?? null,
    };
  });
}

export async function updatePlant(input: PlantFormInput) {
  if (!input.id || !input.catalogId) {
    console.error("updatePlant missing id or catalogId");
    return false;
  }

  const { error: catalogError } = await supabase
    .from("plant_catalog")
    .update({
      common_name: cleanText(input.commonName) ?? "Unnamed plant",
      scientific_name: cleanText(input.scientificName),
      cultivar: cleanText(input.cultivar),
      watering: cleanText(input.watering),
      sunlight: cleanText(input.sunlight),
      pruning_notes: cleanText(input.pruningNotes),
      fertilizer_notes: cleanText(input.fertilizerNotes),
    })
    .eq("id", input.catalogId);

  if (catalogError) {
    console.error("updatePlant catalog error:", catalogError);
    return false;
  }

  const { error: instanceError } = await supabase
    .from("plant_instances")
    .update({
      nickname: cleanText(input.nickname) ?? cleanText(input.commonName),
      map_number: input.mapNumber ?? null,
      plant_group: cleanText(input.group),
      location_description: cleanText(input.location),
      notes: cleanText(input.notes),
    })
    .eq("id", input.id);

  if (instanceError) {
    console.error("updatePlant instance error:", instanceError);
    return false;
  }

  return true;
}

export async function createPlant(input: PlantFormInput) {
  const gardenId = await getDefaultGardenId();

  if (!gardenId) {
    console.error("createPlant: no garden found");
    return false;
  }

  const { data: catalog, error: catalogError } = await supabase
    .from("plant_catalog")
    .insert({
      common_name: cleanText(input.commonName) ?? "Unnamed plant",
      scientific_name: cleanText(input.scientificName),
      cultivar: cleanText(input.cultivar),
      watering: cleanText(input.watering),
      sunlight: cleanText(input.sunlight),
      pruning_notes: cleanText(input.pruningNotes),
      fertilizer_notes: cleanText(input.fertilizerNotes),
      source: "app-manual",
    })
    .select("id")
    .single();

  if (catalogError) {
    console.error("createPlant catalog error:", catalogError);
    return false;
  }

  const { error: instanceError } = await supabase
    .from("plant_instances")
    .insert({
      garden_id: gardenId,
      catalog_id: catalog.id,
      nickname: cleanText(input.nickname) ?? cleanText(input.commonName),
      map_number: input.mapNumber ?? null,
      plant_group: cleanText(input.group),
      location_description: cleanText(input.location),
      notes: cleanText(input.notes),
      care_status: "active",
    });

  if (instanceError) {
    console.error("createPlant instance error:", instanceError);
    return false;
  }

  return true;
}

export async function deletePlant(plantId: string) {
  const { error } = await supabase
    .from("plant_instances")
    .delete()
    .eq("id", plantId);

  if (error) {
    console.error("deletePlant error:", error);
    return false;
  }

  return true;
}
