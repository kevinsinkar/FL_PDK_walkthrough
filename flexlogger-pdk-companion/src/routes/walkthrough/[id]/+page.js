import { error } from '@sveltejs/kit';
import {
  walkthroughs,
  getWalkthrough,
  getPitfall,
  getVi,
  getLifecycleStage
} from '$lib/data/index.js';

export function entries() {
  return walkthroughs.map((w) => ({ id: w.id }));
}

export function load({ params }) {
  const walkthrough = getWalkthrough(params.id);
  if (!walkthrough) throw error(404, `Unknown walkthrough: ${params.id}`);

  const steps = walkthrough.steps.map((s) => ({
    ...s,
    lifecycleStageRecord: s.lifecycleStage ? getLifecycleStage(s.lifecycleStage) : null,
    primaryVi: s.primaryViRef ? getVi(s.primaryViRef) : null,
    pitfallRecords: (s.pitfallRefs ?? []).map(getPitfall).filter(Boolean),
    viRecords: (s.viRefs ?? []).map(getVi).filter(Boolean)
  }));

  return { walkthrough, steps };
}
