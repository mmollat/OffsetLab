import { factoryTireLabel } from "./factoryTires";
import { modelSlug, type TrimData } from "../data/fitment";
import { getFitmentData } from "./getFitmentData";
import { getVehicleModels, type VehicleModel } from "./getVehicleModels";
import { isSupabaseConfigured } from "./supabase";

export type FitmentSeoPreset = {
  style: string;
  label: string;
  front: string;
  rear: string;
  frontTire: string;
  rearTire: string;
  verdict: string;
  risk: string;
};

export type FitmentSeoTrim = {
  trim: string;
  baselineFront: string;
  baselineRear: string;
  baselineTire: string;
  baselineNote?: string;
  baselineVerified: boolean;
  boltPattern: string;
  centerBore: string;
  presets: FitmentSeoPreset[];
};

export type FitmentSeoPage = {
  key: string;
  makeSlug: string;
  makeName: string;
  modelSlug: string;
  modelKey: string;
  modelName: string;
  urlPath: string;
  trims: FitmentSeoTrim[];
};

const styleLabels: Record<string, string> = {
  oemplus: "OEM+",
  flush: "Flush",
  aggressive: "Aggressive",
};

function formatUrlPath(makeSlug: string, modelSlugValue: string) {
  return `/fitment/${makeSlug}/${modelSlugValue}`;
}

function toFitmentSeoPage(vehicle: VehicleModel, trims: TrimData[]): FitmentSeoPage {
  const makeSlug = modelSlug(vehicle.make);
  const modelSlugValue = modelSlug(vehicle.display_name ?? vehicle.model);
  const pageTrims = trims.map((trim) => ({
    trim: trim.trim,
    baselineFront: trim.baseline.front,
    baselineRear: trim.baseline.rear,
    baselineNote: trim.baseline.note,
    baselineVerified: trim.baseline.verified === true,
    baselineTire: factoryTireLabel(trim.baseline.frontTire, trim.baseline.rearTire),
    boltPattern: trim.baseline.boltPattern,
    centerBore: trim.baseline.centerBore,
    presets: Object.entries(trim.presets).map(([style, preset]) => ({
      style,
      label: styleLabels[style] ?? style,
      front: preset.front,
      rear: preset.rear,
      frontTire: preset.frontTire,
      rearTire: preset.rearTire,
      verdict: preset.verdict,
      risk: preset.risk,
    })),
  }));

  return {
    key: `${makeSlug}/${modelSlugValue}`,
    makeSlug,
    makeName: vehicle.make,
    modelSlug: modelSlugValue,
    modelKey: vehicle.model,
    modelName: vehicle.display_name ?? vehicle.model,
    urlPath: formatUrlPath(makeSlug, modelSlugValue),
    trims: pageTrims,
  };
}

export async function getFitmentSeoPages(): Promise<FitmentSeoPage[]> {
  if (!isSupabaseConfigured) return [];

  const [vehicleModels, fitmentData] = await Promise.all([
    getVehicleModels(),
    getFitmentData(undefined, { includeVariants: false }),
  ]);

  return vehicleModels
    .map((vehicle) => toFitmentSeoPage(vehicle, fitmentData[vehicle.model] ?? []))
    .filter((page) => page.trims.length > 0)
    .sort((a, b) => `${a.makeName} ${a.modelName}`.localeCompare(`${b.makeName} ${b.modelName}`));
}

export async function getFitmentSeoPage(makeSlug: string, modelSlugValue: string) {
  if (!isSupabaseConfigured) return null;

  const vehicles = await getVehicleModels({ throwOnError: true });
  const vehicle = vehicles.find(
    (candidate) =>
      modelSlug(candidate.make) === makeSlug &&
      modelSlug(candidate.display_name ?? candidate.model) === modelSlugValue
  );
  if (!vehicle) return null;

  // A guide's metadata and page need only its own manufacturer/model data.
  const data = await getFitmentData(
    { make: vehicle.make, model: vehicle.model },
    { includeVariants: false }
  );
  const trims = data[vehicle.model] ?? [];
  return trims.length ? toFitmentSeoPage(vehicle, trims) : null;
}
