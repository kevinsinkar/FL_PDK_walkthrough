import { error } from '@sveltejs/kit';
import {
  lifecycleStages,
  getLifecycleStage,
  vis,
  pitfallsMatching,
  walkthroughStepsForStage,
  mappingsForLifecycleStage,
  getSurface
} from '$lib/data/index.js';

export function entries() {
  return lifecycleStages.map((s) => ({ stage: s.id }));
}

export function load({ params }) {
  const stage = getLifecycleStage(params.stage);
  if (!stage) throw error(404, `Unknown lifecycle stage: ${params.stage}`);

  const visForStage = vis.filter((v) => v.lifecycleScope?.includes(stage.id));
  const pitfallsForStage = pitfallsMatching({ lifecycleStage: stage.id });
  const stepsForStage = walkthroughStepsForStage(stage.id);
  const mappingsForStage = mappingsForLifecycleStage(stage.id).map((m) => ({
    ...m,
    surface: getSurface(m.uiSurfaceId)
  }));

  return { stage, visForStage, pitfallsForStage, stepsForStage, mappingsForStage };
}
