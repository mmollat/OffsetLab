export const f90GuidePath = "/fitment/bmw/f90-m5";
export const f90Factory20 = {
  front: "20x9.5 ET28",
  rear: "20x10.5 ET28",
  frontTire: "275/35R20",
  rearTire: "285/35R20",
  source: "https://myair-bdr.bmwgroup.com/static/manual/RadReif/downloads/Rad-Reifen/M-GmbH/F90_M5_2017.pdf",
};

export function isF90M5(make: string | null, model: string | null) {
  return make?.toLowerCase() === "bmw" &&
    /^(f90(?:[ -]m5)?|m5[ -]f90)$/i.test(model?.trim() ?? "");
}

export function isF90StylingExample(style: string) {
  return style === "flush" || style === "aggressive";
}

export const f90StylingCaveat = "Styling example only. M xDrive compatibility is unverified.";
