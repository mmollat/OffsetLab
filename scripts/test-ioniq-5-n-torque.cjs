const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
for (const ext of [".ts", ".tsx"]) {
  require.extensions[ext] = (module, filename) => module._compile(ts.transpileModule(
    fs.readFileSync(filename, "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }
  ).outputText, filename);
}
const make = { name: "Hyundai", slug: "hyundai" };
function row(id, slug, fastener, category = "wheels") {
  return {
    id, component: "Wheels", fastener,
    torque_ft_lb: 94, torque_nm: 127, angle_degrees: null,
    notes: "Old source lists 79-94 lb-ft", warning: "Old upper bound warning",
    source_name: "Old source", source_url: "https://example.org", source_note: "Old source note",
    source_checked_at: null,
    torque_categories: { name: "Wheels", slug: category },
    torque_vehicle_generations: {
      slug, name: slug === "ne-ioniq-5-n" ? "NE - Ioniq 5 N" : "NE - Ioniq 5",
      torque_vehicle_models: { name: "Ioniq 5", slug: "ioniq-5", torque_vehicle_makes: make },
    },
  };
}
const data = [
  row("n", "ne-ioniq-5-n", "Wheel lug nuts"),
  row("non-n", "ne-ioniq-5", "Wheel lug nuts"),
  row("unrelated", "ne-ioniq-5-n", "Different fastener", "brakes"),
];
const loader = Module._load;
Module._load = function(request, parent, isMain) {
  if (request === "./supabase" || request.endsWith("/lib/supabase")) {
    const query = { select: () => query, eq: () => query, not: () => query, order: () => query, then: (resolve) => resolve({ data }) };
    return { isSupabaseConfigured: true, supabase: { from: () => query } };
  }
  if (request === "next/link") return ({children, ...props}) => React.createElement("a", props, children);
  if (request === "next/navigation") return { notFound: () => { throw new Error("404"); } };
  return loader.call(this, request, parent, isMain);
};
(async () => {
  const { getVerifiedTorqueSeoPage } = require("../app/lib/getVerifiedTorqueSeoPages");
  const { getTorqueRangeOverride } = require("../app/lib/torqueRangeOverrides");
  const route = require("../app/torque/[make]/[model]/page");
  const params = { make: "hyundai", model: "ne-ioniq-5-n" };
  const { specs } = await getVerifiedTorqueSeoPage(params.make, params.model);
  const spec = specs.find(({ id }) => id === "n");
  assert.equal(spec.torqueFtLb, null);
  assert.equal(spec.torqueNm, null);
  assert.equal(spec.notes, null);
  assert.equal(spec.range.ftLb, "130–145");
  assert.equal(spec.range.nm, "176–196");
  assert.equal(specs.find(({ id }) => id === "unrelated").torqueFtLb, 94);
  assert.equal((await getVerifiedTorqueSeoPage("hyundai", "ne-ioniq-5")).specs[0].torqueFtLb, 94);
  assert.equal(getTorqueRangeOverride("hyundai", params.model, "brakes", "Wheel lug nuts"), null);
  assert.equal(getTorqueRangeOverride("other", params.model, "wheels", "Wheel lug nuts"), null);
  const metadata = await route.generateMetadata({ params });
  assert.equal(metadata.alternates.canonical, "/torque/hyundai/ne-ioniq-5-n");
  for (const desc of [metadata.description, metadata.openGraph.description]) {
    assert.match(desc, /130–145 ft-lb \/ 176–196 Nm/);
    assert.doesNotMatch(desc, /94 ft-lb|127 Nm/);
  }
  // With only the real wheel row, the old values must be absent from the whole page.
  data.pop();
  const html = renderToStaticMarkup(await route.default({ params }));
  assert.match(html, /2025–2027 U.S. models with factory wheels/);
  assert.match(html, /130–145/);
  assert.match(html, /176–196 Nm/);
  assert.doesNotMatch(html, /79-94|94 ft-lb|127 Nm|Old upper bound|example\.org/);
  for (const year of [2025, 2026, 2027]) assert.ok(html.includes(`/NE1N/${year}/en_US/id017ae1aab85.html`));
  const hub = await require("../app/torque/page").default();
  assert.equal(hub.props.verifiedTorqueLinks.find(({ href }) => href === metadata.alternates.canonical).spec, "130–145 ft-lb / 176–196 Nm");
  console.log("PASS: N-only range, source links, rendered guide, metadata and Torque Hub summary");
})().catch(error => { console.error(error); process.exitCode = 1; });
