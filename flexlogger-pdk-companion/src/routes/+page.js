import vis from '$lib/data/vis.json';
import surfaces from '$lib/data/ui-surfaces.json';
import mappings from '$lib/data/mappings.json';
import pitfalls from '$lib/data/pitfalls.json';
import walkthroughs from '$lib/data/walkthroughs.json';
import lifecycle from '$lib/data/lifecycle.json';

export function load() {
  return {
    counts: {
      vis: vis.vis.length,
      surfaces: surfaces.surfaces.length,
      mappings: mappings.mappings.length,
      pitfalls: pitfalls.pitfalls.length,
      walkthroughs: walkthroughs.walkthroughs.length,
      lifecycleStages: lifecycle.stages.length
    },
    samples: {
      vi: vis.vis[0],
      surface: surfaces.surfaces[0],
      mapping: mappings.mappings[0],
      pitfall: pitfalls.pitfalls[0],
      walkthrough: walkthroughs.walkthroughs[0],
      lifecycleStage: lifecycle.stages[0]
    }
  };
}
