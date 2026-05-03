import { vis, surfaces, mappings, pitfalls, walkthroughs, lifecycleStages } from '$lib/data/index.js';

export function load() {
  // Group VIs by category for the toolbox grid.
  const visByCategory = vis.reduce((acc, v) => {
    (acc[v.category] ??= []).push(v);
    return acc;
  }, {});

  return {
    counts: {
      vis: vis.length,
      surfaces: surfaces.filter((s) => s.visible).length,
      mappings: mappings.length,
      pitfalls: pitfalls.length,
      walkthroughs: walkthroughs.length
    },
    walkthroughs,
    pitfalls,
    lifecycleStages,
    surfaces: surfaces.filter((s) => s.visible),
    visByCategory
  };
}
