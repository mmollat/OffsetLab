import { supabase } from "./supabase";
import {
  ConfigurationKey,
  DrivingGoalKey,
  FitmentVariant,
  ModelKey,
  StyleKey,
  TrimData,
} from "../data/fitment";

type FitmentRow = {
  make: string;
  model: ModelKey;
  trim: string;
  style: StyleKey;
  title: string | null;
  subtitle: string | null;
  front: string;
  rear: string;
  front_tire: string;
  rear_tire: string;
  poke_front: string;
  poke_rear: string;
  inner_front: string;
  inner_rear: string;
  diameter: string;
  aggression: number;
  daily: number;
  risk: string;
  verdict: string;
  alternate: string;
  warnings: string[] | null;
  bolt_pattern: string | null;
  center_bore: string | null;
  factory_front?: string | null;
  factory_rear?: string | null;
  factory_tire?: string | null;
};

type FitmentVariantRow = {
  make: string;
  model: ModelKey;
  trim: string;
  style: StyleKey;
  goal: DrivingGoalKey;
  configuration: ConfigurationKey;
  front: string;
  rear: string;
  front_tire: string;
  rear_tire: string;
  note: string | null;
  active: boolean;
};

type FactoryBaselineRow = {
  make: string;
  model: ModelKey;
  trim: string;
  front: string;
  rear: string;
  tire: string;
  bolt_pattern: string | null;
  center_bore: string | null;
  source_status: string | null;
  active: boolean;
  is_default?: boolean | null;
  package_name?: string | null;
  market?: string | null;
  year_start?: number | null;
  year_end?: number | null;
};

type FitmentScope = { make: string; model: string };

function getBaselineKey(row: Pick<FitmentRow, "make" | "model" | "trim">) {
  return [row.make, row.model, row.trim].join("::");
}

function getBaselineFromRow(row: FitmentRow, factoryBaseline?: FactoryBaselineRow) {
  // Recommendation rows must never masquerade as factory data. If the verified
  // baseline query fails or has no matching row, leave the baseline blank so
  // every consumer can hide it instead of falling back to an OEM+ preset.
  const front = factoryBaseline?.front ?? "";
  const rear = factoryBaseline?.rear ?? "";
  const tire = factoryBaseline?.tire ?? "";
  // Verified baselines can store a labeled pair or one size for both axles.
  const axleTires = tire.trim().match(/^(.+?)\s+front\s*\/\s*(.+?)\s+rear$/i);
  const yearRange = factoryBaseline?.year_start
    ? factoryBaseline.year_end && factoryBaseline.year_end !== factoryBaseline.year_start
      ? `${factoryBaseline.year_start}-${factoryBaseline.year_end}`
      : factoryBaseline.year_end === factoryBaseline.year_start
        ? `${factoryBaseline.year_start}`
        : `${factoryBaseline.year_start}-present`
    : undefined;
  const applicability = factoryBaseline
    ? [yearRange, factoryBaseline.market, factoryBaseline.package_name]
        .filter(Boolean)
        .join(" · ")
    : undefined;
  return {
    front,
    rear,
    tire,
    frontTire: axleTires?.[1] ?? tire,
    rearTire: axleTires?.[2] ?? tire,
    applicability,
    verified: factoryBaseline?.source_status === "verified",
    boltPattern: factoryBaseline?.bolt_pattern ?? row.bolt_pattern ?? "",
    centerBore: factoryBaseline?.center_bore ?? row.center_bore ?? "",
  };
}

function getVariantKey(row: Pick<FitmentVariantRow, "make" | "model" | "trim" | "style">) {
  return [row.make, row.model, row.trim, row.style].join("::");
}

async function getFitmentVariants(scope?: FitmentScope) {
  let query = supabase
    .from("fitment_preset_variants")
    .select("make,model,trim,style,goal,configuration,front,rear,front_tire,rear_tire,note,active")
    .eq("active", true);
  if (scope) query = query.eq("make", scope.make).eq("model", scope.model);
  const { data, error } = await query;

  if (error || !data) {
    const message = error?.message ?? "";

    if (message.includes("fitment_preset_variants")) {
      console.error("Unable to load fitment_preset_variants; using fallback fitment variants.", {
        code: error?.code,
        message,
      });
    } else {
      console.error("Error loading fitment variants:", error);
    }

    return new Map<string, FitmentVariant[]>();
  }

  return (data as FitmentVariantRow[]).reduce((variants, row) => {
    const key = getVariantKey(row);
    const list = variants.get(key) ?? [];

    list.push({
      goal: row.goal,
      configuration: row.configuration,
      front: row.front,
      rear: row.rear,
      frontTire: row.front_tire,
      rearTire: row.rear_tire,
      note: row.note ?? undefined,
    });

    variants.set(key, list);
    return variants;
  }, new Map<string, FitmentVariant[]>());
}

async function getFactoryBaselines(scope?: FitmentScope) {
  let query = supabase
    .from("fitment_factory_baselines")
    .select("*")
    .eq("active", true)
    .eq("is_default", true)
    .eq("source_status", "verified");
  if (scope) query = query.eq("make", scope.make).eq("model", scope.model);
  const { data, error } = await query;

  if (error || !data) {
    if (scope) throw new Error("Unable to load the guide factory baseline.");
    const message = error?.message ?? "";

    if (message.includes("fitment_factory_baselines")) {
      console.info("fitment_factory_baselines table is not available yet; using legacy baseline fields.");
    } else {
      console.error("Error loading factory baselines:", error);
    }

    return new Map<string, FactoryBaselineRow>();
  }

  return (data as FactoryBaselineRow[]).reduce((baselines, row) => {
    baselines.set(getBaselineKey(row), row);
    return baselines;
  }, new Map<string, FactoryBaselineRow>());
}

export async function getFitmentData(
  scope?: FitmentScope,
  { includeVariants = true } = {}
): Promise<Record<ModelKey, TrimData[]>> {
  const pageSize = 1000;
  let from = 0;
  let allRows: FitmentRow[] = [];
  const [factoryBaselineMap, variantMap] = await Promise.all([
    getFactoryBaselines(scope),
    includeVariants ? getFitmentVariants(scope) : new Map<string, FitmentVariant[]>(),
  ]);

  while (true) {
    let query = supabase
      .from("fitment_presets")
      .select("*")
      .eq("active", true);
    if (scope) query = query.eq("make", scope.make).eq("model", scope.model);
    const { data, error } = await query
      .order("make", { ascending: true })
      .order("model", { ascending: true })
      .order("trim", { ascending: true })
      .order("style", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error || !data) {
      if (scope) throw new Error("Unable to load the guide fitment presets.");
      console.error("Error loading fitment data:", error);
      return {};
    }

    allRows = [...allRows, ...(data as FitmentRow[])];

    if (data.length < pageSize) break;

    from += pageSize;
  }

  const grouped: Record<ModelKey, Record<string, TrimData>> = {} as any;
  allRows.forEach((row) => {
    if (!grouped[row.model]) grouped[row.model] = {};

    const factoryBaseline = factoryBaselineMap.get(getBaselineKey(row));

    if (!grouped[row.model][row.trim]) {
      grouped[row.model][row.trim] = {
        trim: row.trim,
        baseline: getBaselineFromRow(row, factoryBaseline),
        presets: {} as any,
      };
    }

    grouped[row.model][row.trim].presets[row.style] = {
      title: row.title ?? row.style.toUpperCase(),
      subtitle: row.subtitle ?? "",
      front: row.front,
      rear: row.rear,
      frontTire: row.front_tire,
      rearTire: row.rear_tire,
      pokeFront: row.poke_front,
      pokeRear: row.poke_rear,
      innerFront: row.inner_front,
      innerRear: row.inner_rear,
      diameter: row.diameter,
      aggression: row.aggression,
      daily: row.daily,
      risk: row.risk,
      verdict: row.verdict,
      warnings: row.warnings ?? [],
      alternate: row.alternate,
      variants: variantMap.get(getVariantKey(row)) ?? [],
    };
  });

  const result: Record<ModelKey, TrimData[]> = {} as any;

  Object.entries(grouped).forEach(([model, trims]) => {
    result[model as ModelKey] = Object.values(trims);
  });

  return result;
}
