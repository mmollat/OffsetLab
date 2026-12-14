export const GARAGE_DRAFT = "offset-lab.garage-draft.v1";

export const emptySetup = { front: "", rear: "", front_tire: "", rear_tire: "" };
export const emptyVehicle = {
  model_year: "", make: "", model: "", trim: "", nickname: "", ...emptySetup,
};
export type VehicleDraft = typeof emptyVehicle;
export type GarageVehicle = Omit<VehicleDraft, "model_year"> & { id: string; model_year: number };

export function readCompareDraft(): Partial<VehicleDraft> | null {
  try {
    const raw = sessionStorage.getItem(GARAGE_DRAFT);
    if (!raw) return null;
    const candidate = JSON.parse(raw);
    if (!candidate || typeof candidate !== "object") return null;
    const result: Partial<VehicleDraft> = {};
    for (const key of Object.keys(emptyVehicle) as Array<keyof VehicleDraft>) {
      const value = candidate[key];
      if (typeof value === "string" && value.length <= 120) result[key] = value;
    }
    return result;
  } catch { return null; }
}

export function saveCompareDraft(draft: Partial<VehicleDraft>) {
  try { sessionStorage.setItem(GARAGE_DRAFT, JSON.stringify(draft)); return true; }
  catch { return false; }
}

export function clearCompareDraft() {
  try { sessionStorage.removeItem(GARAGE_DRAFT); } catch { /* storage unavailable */ }
}

const CALCULATOR_DRAFT = "offset-lab.garage-calculator.v1";

export function garageWheelDimensions(spec: string): {width: string; offset: string} | null {
  const match = spec.trim().match(/^\d{2}\s*[x×]\s*(\d+(?:\.\d+)?)\s*(?:·\s*)?(?:ET\s*([+\-−]?\d+)|([+\-−]\d+))\s*(?:mm)?$/i);
  if (!match) return null;
  const width = Number(match[1]);
  const offset = Number((match[2] || match[3]).replace("−","-"));
  return width >= 3 && width <= 25 && Math.abs(offset) <= 200 ? {width:String(width),offset:String(offset)} : null;
}

export function prepareCalculator(spec: string) {
  const record = garageWheelDimensions(spec);
  if (!record) return false;
  try { sessionStorage.setItem(CALCULATOR_DRAFT, JSON.stringify(record)); return true; }
  catch { return false; }
}

export function takeCalculatorSetup(): {width: string; offset: string} | null {
  try {
    const value = sessionStorage.getItem(CALCULATOR_DRAFT);
    sessionStorage.removeItem(CALCULATOR_DRAFT);
    if (!value) return null;
    const item = JSON.parse(value);
    if (typeof item?.width !== "string" || typeof item?.offset !== "string") return null;
    return garageWheelDimensions(`20x${item.width} ET${item.offset}`);
  } catch { return null; }
}
