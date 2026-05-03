// Single import surface for the JSON data layer + cross-reference helpers.
// Keep components free of join logic — query through the helpers here.

import visFile from './vis.json';
import surfacesFile from './ui-surfaces.json';
import mappingsFile from './mappings.json';
import pitfallsFile from './pitfalls.json';
import walkthroughsFile from './walkthroughs.json';
import lifecycleFile from './lifecycle.json';

export const vis = visFile.vis;
export const surfaces = surfacesFile.surfaces;
export const mappings = mappingsFile.mappings;
export const pitfalls = pitfallsFile.pitfalls;
export const walkthroughs = walkthroughsFile.walkthroughs;
export const lifecycleStages = lifecycleFile.stages;

const visById = new Map(vis.map((v) => [v.id, v]));
const surfacesById = new Map(surfaces.map((s) => [s.id, s]));
const pitfallsById = new Map(pitfalls.map((p) => [p.id, p]));
const walkthroughsById = new Map(walkthroughs.map((w) => [w.id, w]));
const lifecycleById = new Map(lifecycleStages.map((s) => [s.id, s]));

export const getVi = (id) => visById.get(id) ?? null;
export const getSurface = (id) => surfacesById.get(id) ?? null;
export const getPitfall = (id) => pitfallsById.get(id) ?? null;
export const getWalkthrough = (id) => walkthroughsById.get(id) ?? null;
export const getLifecycleStage = (id) => lifecycleById.get(id) ?? null;

/** All mappings whose viId matches. */
export const mappingsForVi = (viId) => mappings.filter((m) => m.viId === viId);

/** All mappings whose uiSurfaceId matches. */
export const mappingsForSurface = (surfaceId) => mappings.filter((m) => m.uiSurfaceId === surfaceId);

/** All mappings whose lifecycleStage matches. */
export const mappingsForLifecycleStage = (stageId) => mappings.filter((m) => m.lifecycleStage === stageId);

/** Pitfalls relevant to the given filter. Empty filter = all pitfalls. */
export function pitfallsMatching({ template = null, lifecycleStage = null, viId = null, surfaceId = null } = {}) {
  return pitfalls.filter((p) => {
    if (template && !p.templates.includes(template)) return false;
    if (lifecycleStage && !p.lifecycleStages.includes(lifecycleStage)) return false;
    if (viId && !p.relatedTo?.some((r) => r.type === 'vi' && r.id === viId)) return false;
    if (surfaceId && !p.relatedTo?.some((r) => r.type === 'ui-surface' && r.id === surfaceId)) return false;
    return true;
  });
}

/** Walkthrough steps that reference the given VI. Returns [{walkthroughId, stepId, walkthrough, step}]. */
export function walkthroughStepsForVi(viId) {
  const out = [];
  for (const w of walkthroughs) {
    for (const s of w.steps) {
      if (s.primaryViRef === viId || s.viRefs?.includes(viId)) {
        out.push({ walkthroughId: w.id, stepId: s.id, walkthrough: w, step: s });
      }
    }
  }
  return out;
}

/** Walkthrough steps mapped to a given lifecycle stage. */
export function walkthroughStepsForStage(stageId) {
  const out = [];
  for (const w of walkthroughs) {
    for (const s of w.steps) {
      if (s.lifecycleStage === stageId) out.push({ walkthroughId: w.id, stepId: s.id, walkthrough: w, step: s });
    }
  }
  return out;
}

/** All entity records (used to enumerate prerender entries + global search). */
export function allEntities() {
  return [
    ...vis.map((v) => ({ type: 'vi', id: v.id, label: v.canonicalName, record: v })),
    ...surfaces.map((s) => ({ type: 'ui-surface', id: s.id, label: s.label, record: s })),
    ...pitfalls.map((p) => ({ type: 'pitfall', id: p.id, label: p.title, record: p })),
    ...walkthroughs.map((w) => ({ type: 'walkthrough', id: w.id, label: w.title, record: w })),
    ...lifecycleStages.map((s) => ({ type: 'lifecycle-stage', id: s.id, label: s.label, record: s }))
  ];
}
