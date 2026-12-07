(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ConstLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {

  // CODATA / SI defining values: the numbers on the Thanawiya formula sheet and the standard data booklet.
  var CONSTANTS = [
    { name: 'speed of light in vacuum', symbol: 'c', value: 2.99792458e8, unit: 'm/s', category: 'universal', exact: true },
    { name: 'gravitational constant', symbol: 'G', value: 6.67430e-11, unit: 'N·m²/kg²', category: 'gravitation' },
    { name: 'standard gravity', symbol: 'g', value: 9.80665, unit: 'm/s²', category: 'gravitation', exact: true, note: 'the Egyptian syllabus value 9.8 m/s² is what the calculators on this site use' },
    { name: 'Planck constant', symbol: 'h', value: 6.62607015e-34, unit: 'J·s', category: 'quantum', exact: true },
    { name: 'reduced Planck constant', symbol: 'ħ', value: 1.054571817e-34, unit: 'J·s', category: 'quantum' },
    { name: 'elementary charge', symbol: 'e', value: 1.602176634e-19, unit: 'C', category: 'electromagnetism', exact: true },
    { name: 'electron mass', symbol: 'mₑ', value: 9.1093837015e-31, unit: 'kg', category: 'particles' },
    { name: 'proton mass', symbol: 'm_p', value: 1.67262192369e-27, unit: 'kg', category: 'particles' },
    { name: 'neutron mass', symbol: 'm_n', value: 1.67492749804e-27, unit: 'kg', category: 'particles' },
    { name: 'atomic mass unit', symbol: 'u', value: 1.66053906660e-27, unit: 'kg', category: 'particles' },
    { name: 'Avogadro constant', symbol: 'N_A', value: 6.02214076e23, unit: '1/mol', category: 'thermal', exact: true },
    { name: 'Boltzmann constant', symbol: 'k_B', value: 1.380649e-23, unit: 'J/K', category: 'thermal', exact: true },
    { name: 'molar gas constant', symbol: 'R', value: 8.314462618, unit: 'J/(mol·K)', category: 'thermal' },
    { name: 'Stefan-Boltzmann constant', symbol: 'σ', value: 5.670374419e-8, unit: 'W/(m²·K⁴)', category: 'thermal' },
    { name: 'Coulomb constant', symbol: 'k', value: 8.9875517923e9, unit: 'N·m²/C²', category: 'electromagnetism' },
    { name: 'vacuum permittivity', symbol: 'ε₀', value: 8.8541878128e-12, unit: 'F/m', category: 'electromagnetism' },
    { name: 'vacuum permeability', symbol: 'μ₀', value: 1.25663706212e-6, unit: 'N/A²', category: 'electromagnetism' },
    { name: 'Faraday constant', symbol: 'F', value: 96485.33212, unit: 'C/mol', category: 'electromagnetism' },
    { name: 'electron volt', symbol: 'eV', value: 1.602176634e-19, unit: 'J', category: 'quantum', exact: true },
    { name: 'Rydberg constant', symbol: 'R∞', value: 1.0973731568160e7, unit: '1/m', category: 'quantum' },
    { name: 'Bohr radius', symbol: 'a₀', value: 5.29177210903e-11, unit: 'm', category: 'quantum' },
    { name: 'standard atmosphere', symbol: 'atm', value: 101325, unit: 'Pa', category: 'thermal', exact: true },
    { name: 'molar volume at STP', symbol: 'V_m', value: 2.2413969e-2, unit: 'm³/mol', category: 'thermal' },
    { name: 'mass of the Earth', symbol: 'M_E', value: 5.9722e24, unit: 'kg', category: 'astronomy' },
    { name: 'mean radius of the Earth', symbol: 'R_E', value: 6.371e6, unit: 'm', category: 'astronomy' },
    { name: 'astronomical unit', symbol: 'AU', value: 1.495978707e11, unit: 'm', category: 'astronomy', exact: true },
    { name: 'mass of the Sun', symbol: 'M_☉', value: 1.98847e30, unit: 'kg', category: 'astronomy' },
    { name: 'mean distance to the Moon', symbol: 'd_M', value: 3.844e8, unit: 'm', category: 'astronomy' },
    { name: 'sidereal day', symbol: 'day', value: 86164.0905, unit: 's', category: 'astronomy' }
  ];

  // textbook material data used in the Thanawiya heat chapter
  var MATERIALS = [
    { name: 'water', density: 1000, c: 4186, latentFusion: 3.34e5, latentVaporisation: 2.26e6 },
    { name: 'ice', density: 917, c: 2100, latentFusion: 3.34e5 },
    { name: 'aluminium', density: 2700, c: 900 },
    { name: 'copper', density: 8960, c: 385 },
    { name: 'iron', density: 7870, c: 450 },
    { name: 'steel', density: 7850, c: 450 },
    { name: 'glass', density: 2500, c: 840 },
    { name: 'lead', density: 11340, c: 128 },
    { name: 'mercury', density: 13600, c: 140 },
    { name: 'ethanol', density: 789, c: 2400, latentVaporisation: 8.5e5 },
    { name: 'air (at 20 °C)', density: 1.204, c: 1005 }
  ];

  function categories() {
    var seen = {}, out = [];
    for (var i = 0; i < CONSTANTS.length; i++) {
      var c = CONSTANTS[i].category;
      if (!seen[c]) { seen[c] = 1; out.push(c); }
    }
    return out;
  }

  function byCategory(cat) {
    if (!cat || cat === 'all') return CONSTANTS.slice();
    return CONSTANTS.filter(function (c) { return c.category === cat; });
  }

  function normText(s) {
    return String(s).toLowerCase().replace(/[₀-₉]/g, function (ch) { return String(ch.charCodeAt(0) - 8320); });
  }

  function search(query, cat) {
    var pool = byCategory(cat);
    var q = normText(query).trim();
    if (!q) return pool;
    var terms = q.split(/\s+/), scored = [];
    for (var i = 0; i < pool.length; i++) {
      var c = pool[i];
      var hay = normText(c.name + ' ' + c.symbol + ' ' + c.category + ' ' + c.unit);
      var score = 0, all = true;
      for (var t = 0; t < terms.length; t++) {
        var term = terms[t];
        if (hay.indexOf(term) >= 0) {
          score += normText(c.name).indexOf(term) === 0 ? 4 : (normText(c.symbol) === term ? 5 : 1);
        } else { all = false; break; }
      }
      if (all) scored.push({ c: c, score: score });
    }
    scored.sort(function (a, b) { return b.score - a.score || a.c.name.localeCompare(b.c.name); });
    return scored.map(function (s) { return s.c; });
  }

  function findMaterial(name) {
    var q = String(name).toLowerCase().trim();
    for (var i = 0; i < MATERIALS.length; i++) {
      if (MATERIALS[i].name.toLowerCase() === q) return MATERIALS[i];
    }
    return null;
  }

  function sci(x, dp) {
    if (!isFinite(x)) return '—';
    if (x === 0) return '0';
    dp = dp === undefined ? 4 : dp;
    var exp = Math.floor(Math.log10(Math.abs(x)));
    var mant = x / Math.pow(10, exp);
    return Number(mant.toFixed(dp)) + '×10^' + exp;
  }
  function pretty(x, dp) {
    if (!isFinite(x)) return '—';
    var a = Math.abs(x);
    if (x !== 0 && (a >= 1e5 || a < 1e-3)) return sci(x, dp === undefined ? 4 : dp);
    var p = Math.pow(10, dp === undefined ? 4 : dp);
    var r = Math.round(x * p) / p;
    return String(Object.is(r, -0) ? 0 : r);
  }

  function heatEnergy(m, c, dT) { return m * c * dT; }
  function latentEnergy(m, L) { return m * L; }

  return {
    CONSTANTS: CONSTANTS, MATERIALS: MATERIALS,
    categories: categories, byCategory: byCategory, search: search, findMaterial: findMaterial,
    sci: sci, pretty: pretty, heatEnergy: heatEnergy, latentEnergy: latentEnergy
  };
});
