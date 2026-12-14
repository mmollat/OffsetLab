// The torque database stores scalar values. Keep this exact, model-specific
// factory range intact on every public surface rather than substituting an endpoint.
const ioniq5NWheelLugRange = {
  ftLb: "130–145",
  nm: "176–196",
  scope: "2025–2027 U.S. models with factory wheels",
  warning: "This range is for the factory wheels and fasteners. Confirm the exact model-year manual and the applicable specifications if your wheels or hardware are not original.",
  sourceName: "Hyundai Ioniq 5 N U.S. Owner’s Manuals",
  sourceNote: "See Wheel lug nut torque in the Tires and Wheels table for your model year.",
  checkedAt: "2026-12-14T04:26:00Z",
  sources: [2025, 2026, 2027].map((year) => ({
    label: `${year} Hyundai manual`,
    url: `https://ownersmanual.hyundai.com/full_webhelp/NE1N/${year}/en_US/id017ae1aab85.html`,
  })),
};

export type TorqueRangeOverride = typeof ioniq5NWheelLugRange;

export function getTorqueRangeOverride(
  make: string | undefined,
  generation: string | undefined,
  category: string | undefined,
  fastener: string
): TorqueRangeOverride | null {
  return make === "hyundai" &&
    generation === "ne-ioniq-5-n" &&
    category === "wheels" &&
    fastener.trim().toLowerCase() === "wheel lug nuts"
    ? ioniq5NWheelLugRange
    : null;
}

export function formatTorqueRange(range: TorqueRangeOverride) {
  return `${range.ftLb} ft-lb / ${range.nm} Nm`;
}
