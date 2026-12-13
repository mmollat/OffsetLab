const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const Module = require('node:module');
const React = require('react');
const {create, act} = require('react-test-renderer');

for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (mod, file) => mod._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true},
  }).outputText, file);
}
const {bmwXDriveFitmentWarnings: warnings, rimTireDiameterWarning} = require('../app/lib/bmwFitmentWarnings.ts');
const base = {
  front: '19x9.5 ET20', rear: '20x10.5 ET20', frontTire: '275/35ZR19', rearTire: '285/30ZR20',
  boltPattern: '5x112', centerBore: '66.6mm', verified: true,
};
const preset = {
  title: 'Flush', subtitle: 'Fixture subtitle', front: '19x9.5 ET12', rear: '20x11 ET18',
  frontTire: '285/30R20', rearTire: '305/30R20', risk: 'Low / Moderate',
  pokeFront: '+8 mm', pokeRear: '+8 mm', innerFront: '0 mm', innerRear: '0 mm', diameter: '20 inches',
  aggression: 7, daily: 8, verdict: 'DEMO PRESET VERDICT', alternate: 'DEMO ALTERNATE', warnings: [], variants: [],
};
const g80 = 'M3 Competition xDrive', g82 = 'M4 Competition xDrive', rwd = 'M4 Competition';
const validRimPair = {...preset, front: '20x10 ET18'};
assert.match(warnings('BMW', 'G80', g80, preset).mountIssues[0], /Front: a 20-inch tire cannot mount on a 19-inch wheel/);
assert.match(warnings('BMW', 'G82-M4', g82, validRimPair).apexSource, /apexwheels/);
assert.equal(warnings('BMW', 'G82', rwd, validRimPair), null);
assert.equal(warnings('BMW', 'G80', g80, base), null);
assert.equal(warnings('BMW', 'F90', 'M5 xDrive', preset), null);
assert.match(rimTireDiameterWarning('Rear', '21×11 ET18', '305/30ZR20 (103Y)'), /Rear: a 20-inch tire/);
assert.equal(rimTireDiameterWarning('Front', 'unknown', '285/30R20'), null);
assert.equal(rimTireDiameterWarning('Rear', '20x11 ET18', '305/30R20'), null);

const makes = ['G80', 'G82'].map(model => ({make: 'BMW', model, active: true}));
const trims = [['G80', g80], ['G82', g82], ['G82', rwd]].map(([model, trim]) => ({make: 'BMW', model, trim, active: true}));
const db = Object.fromEntries(makes.map(({model}) => [model, trims.filter(t => t.model === model).map(t => ({
  trim: t.trim, baseline: base,
  presets: {flush: model === 'G80' ? preset : validRimPair, aggressive: validRimPair, oemplus: {...preset, ...base}},
}))]));
const originalLoad = Module._load;
Module._load = function(request, parent, isMain) {
  if (request.endsWith('/getFitmentData')) return {getFitmentData: async () => db};
  if (request.endsWith('/getVehicleModels')) return {getVehicleModels: async () => makes};
  if (request.endsWith('/getVehicleTrims')) return {getVehicleTrims: async () => trims};
  if (request.endsWith('/supabase')) return {supabase: {from: () => {
    const q = {select: () => q, eq: () => q, order: () => q,
      then: resolve => Promise.resolve({data: [], error: null}).then(resolve)};
    return q;
  }}};
  if (request === 'next/link') return ({children, ...props}) => React.createElement('a', props, children);
  if (parent?.filename.endsWith('/fitment/page.tsx') && request.includes('/components/') && !request.endsWith('/BmwFitmentWarning')) return () => null;
  return originalLoad.call(this, request, parent, isMain);
};

const Fitment = require('../app/fitment/page.tsx').default;
const Compare = require('../app/compare/page.tsx').default;
const text = n => n == null ? '' : typeof n === 'string' ? n : Array.isArray(n) ? n.map(text).join(' ') : text(n.children);
async function render(Route, path) {
  global.window = {
    location: new URL(path, 'https://offset-lab.com'), addEventListener() {}, removeEventListener() {},
    history: {replaceState(_a, _b, url) { window.location = new URL(url, window.location); }},
  };
  let tree;
  await act(async () => {tree = create(React.createElement(Route));});
  return tree;
}

(async () => {
  for (const [model, trim, style, expected] of [
    ['G80', g80, 'flush', /cannot mount/],
    ['G80', g80, 'aggressive', /Not recommended for xDrive/],
    ['G82', g82, 'flush', /Not recommended for xDrive/],
    ['G82', g82, 'aggressive', /Not recommended for xDrive/],
    ['G82', rwd, 'flush', null],
    ['G80', g80, 'oemplus', null],
  ]) {
    const query = new URLSearchParams({make: 'BMW', model, trim, style, goal: 'street', configuration: 'staggered'});
    let tree = await render(Fitment, '/fitment?' + query);
    const fitmentText = text(tree.toJSON());
    const link = tree.root.findAllByType('a').find(a => a.props.href?.startsWith('/compare?')).props.href;
    const compareParams = new URL(link, window.location).searchParams;
    const sizes = db[model].find(row => row.trim === trim).presets[style];
    for (const key of ['front', 'rear', 'frontTire', 'rearTire']) assert.equal(compareParams.get(key), sizes[key]);
    if (expected) {assert.match(fitmentText, expected); assert.doesNotMatch(fitmentText, /Daily-Friendly|DEMO PRESET VERDICT/);}
    else assert.doesNotMatch(fitmentText, /cannot mount|Not recommended for xDrive/);
    await act(async () => tree.unmount());

    tree = await render(Compare, link);
    const compareText = text(tree.toJSON());
    if (expected) {assert.match(compareText, expected); assert.doesNotMatch(compareText, /DEMO PRESET VERDICT/);}
    else assert.doesNotMatch(compareText, /cannot mount|Not recommended for xDrive/);
    assert.match(compareText, /Factory Baseline/);
    assert.equal(window.location.searchParams.get('frontTire'), sizes.frontTire);
    assert.ok(tree.root.findAllByType('a').some(a => a.props.href?.startsWith('/fitment?')));
    await act(async () => tree.unmount());
  }
  console.log('PASS: both axle diameter checks, targeted G80/G82 xDrive warnings, RWD/OEM+ isolation, and unchanged Fitment → Compare handoffs.');
})().catch(e => {console.error(e); process.exitCode = 1;});
