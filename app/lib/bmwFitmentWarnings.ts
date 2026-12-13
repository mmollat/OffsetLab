const apexGuides = {
  g80: "https://apexwheels.com/fitment-guides/bmw/m3/bmw-g80-m3-wheel-and-tire-fitment-guide",
  g82: "https://apexwheels.com/fitment-guides/bmw/m4/bmw-g82-g83-m4-wheel-and-tire-fitment-guide",
};

type FitmentSizes = {
  front: string;
  rear: string;
  frontTire: string;
  rearTire: string;
};

function tireSize(tire: string) {
  return tire.trim().match(/^(\d{3})\s*\/\s*(\d{2})\s*Z?R\s*(\d{2}(?:\.\d+)?)(?=\s|$)/i);
}

export function rimTireDiameterWarning(axle: string, wheel: string, tire: string) {
  const rimDiameter = wheel.trim().match(/^(\d{2}(?:\.\d+)?)\s*[x×]\s*\d/i)?.[1];
  const tireDiameter = tireSize(tire)?.[3];
  if (!rimDiameter || !tireDiameter || Number(rimDiameter) === Number(tireDiameter)) return null;
  return `${axle}: a ${tireDiameter}-inch tire cannot mount on a ${rimDiameter}-inch wheel. Do not order these sizes together.`;
}

export function bmwXDriveFitmentWarnings(
  make: string | null,
  model: string | null,
  trim: string,
  setup: FitmentSizes | null | undefined,
) {
  const chassis = model?.trim().match(/^(g80|g82)(?:$|[ -])/i)?.[1].toLowerCase();
  if (!setup || !/^bmw$/i.test(make?.trim() ?? "") ||
      (chassis !== "g80" && chassis !== "g82") || !/\bxdrive\b/i.test(trim)) return null;

  const mountIssues = [
    rimTireDiameterWarning("Front", setup.front, setup.frontTire),
    rimTireDiameterWarning("Rear", setup.rear, setup.rearTire),
  ].filter((message): message is string => message !== null);

  const canonicalTire = (value: string) => tireSize(value)?.slice(1).join("/");
  const apexSource = canonicalTire(setup.frontTire) === "285/30/20" &&
    canonicalTire(setup.rearTire) === "305/30/20" ? apexGuides[chassis] : null;
  if (!mountIssues.length && !apexSource) return null;

  return {
    label: mountIssues.length ? "Wheel and tire mismatch" : "Not recommended for xDrive",
    mountIssues,
    apexSource,
  };
}
