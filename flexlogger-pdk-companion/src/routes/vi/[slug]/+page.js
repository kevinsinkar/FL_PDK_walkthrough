import { error } from '@sveltejs/kit';
import {
  vis,
  getVi,
  mappingsForVi,
  pitfallsMatching,
  walkthroughStepsForVi,
  getSurface,
  getLifecycleStage
} from '$lib/data/index.js';

export function entries() {
  return vis.map((v) => ({ slug: v.id }));
}

export function load({ params }) {
  const vi = getVi(params.slug);
  if (!vi) throw error(404, `Unknown VI: ${params.slug}`);

  const viMappings = mappingsForVi(vi.id).map((m) => ({
    ...m,
    surface: getSurface(m.uiSurfaceId),
    lifecycleStageRecord: getLifecycleStage(m.lifecycleStage)
  }));

  const relatedPitfalls = pitfallsMatching({ viId: vi.id });
  const usedInWalkthroughs = walkthroughStepsForVi(vi.id);

  // Distinct lifecycle stages this VI is intended to be called in.
  const lifecycleScopeRecords = (vi.lifecycleScope ?? []).map(getLifecycleStage).filter(Boolean);

  return { vi, viMappings, relatedPitfalls, usedInWalkthroughs, lifecycleScopeRecords };
}
