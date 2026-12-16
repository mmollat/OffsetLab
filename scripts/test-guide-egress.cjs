/* Offline scoped guide regression. Imports the production loaders against an in-memory API. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
require.extensions[".ts"] = (module, filename) => {
  module._compile(ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText, filename);
};
const tesla = { make: "Tesla", model: "Model 3", display_name: "Model 3", sort_order: 1, active: true };
const bmw = { make: "BMW", model: "G80", display_name: "G80 - M3", sort_order: 2, active: true };
const tables = {
  vehicle_models: [tesla, bmw],
  fitment_factory_baselines: [
    { ...tesla, trim: "Performance", is_default: true, source_status: "verified",
      front: "20x9 ET34", rear: "20x10 ET45", tire: "235/35R20 front / 275/30R20 rear" },
  ],
  fitment_presets: [
    { ...tesla, trim: "Performance", style: "flush", front: "20x9 +30", rear: "20x10 +35" },
    { ...bmw, trim: "M3", style: "flush", front: "19x10 +20", rear: "20x11 +20" },
  ],
  fitment_preset_variants: [
    { ...tesla, trim: "Performance", style: "flush", goal: "street", configuration: "staggered",
      front: "20x9 +30", rear: "20x10 +35" },
  ],
};
const requests = [];
let failTable;
const originalLoad = Module._load;
Module._load = function(request, parent, isMain) {
  if (request !== "./supabase") return originalLoad.call(this, request, parent, isMain);
  return { isSupabaseConfigured: true, supabase: { from(table) {
    const filters = {};
    let rows = tables[table];
    const q = {
      select: () => q,
      eq: (key, value) => { filters[key] = value; rows = rows.filter(row => row[key] === value); return q; },
      order: () => q,
      range: (start, end) => { rows = rows.slice(start, end + 1); return q; },
      then: (resolve) => {
        requests.push({ table, filters: { ...filters } });
        return Promise.resolve(table === failTable
          ? { data: null, error: { message: "Temporary upstream error" } }
          : { data: rows, error: null }).then(resolve);
      },
    };
    return q;
  } } };
};
(async () => {
  const { getFitmentSeoPage, getFitmentSeoPages } = require("../app/lib/getFitmentSeoPages.ts");
  const { getFitmentData } = require("../app/lib/getFitmentData.ts");
  const index = await getFitmentSeoPages();
  assert.equal(index.length, 2);
  assert.ok(index.some(page => page.urlPath === "/fitment/bmw/g80-m3"));
  assert.equal(requests.some(x => x.table === "fitment_preset_variants"), false);
  requests.length = 0;
  const guide = await getFitmentSeoPage("tesla", "model-3");
  assert.deepEqual(guide, index.find(page => page.makeSlug === "tesla"));
  assert.equal(guide.trims[0].baselineTire, "235/35R20 front / 275/30R20 rear");
  assert.equal(guide.trims[0].baselineVerified, true);
  assert.deepEqual(requests.filter(x => x.table !== "vehicle_models").map(x => x.table).sort(),
    ["fitment_factory_baselines", "fitment_presets"]);
  for (const x of requests.filter(x => x.table.startsWith("fitment_"))) {
    assert.equal(x.filters.make, "Tesla");
    assert.equal(x.filters.model, "Model 3");
  }
  requests.length = 0;
  assert.equal(await getFitmentSeoPage("bmw", "model-3"), null);
  assert.deepEqual(requests.map(x => x.table), ["vehicle_models"]);
  for (const table of ["vehicle_models", "fitment_factory_baselines", "fitment_presets"]) {
    failTable = table;
    await assert.rejects(getFitmentSeoPage("tesla", "model-3"), /Unable to load/);
  }
  failTable = null;
  const interactive = await getFitmentData();
  assert.equal(interactive["Model 3"][0].presets.flush.variants.length, 1);
  assert.equal(interactive.G80[0].presets.flush.front, "19x10 +20");
  console.log("PASS: URLs and data match; guides read only their vehicle; wrong routes skip catalog queries; temporary failures aren't 404s; interactive variants are unchanged.");
})().catch(error => { console.error(error); process.exitCode = 1; });
