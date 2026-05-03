import { error } from '@sveltejs/kit';
import { pitfalls, getPitfall, getVi, getSurface, getLifecycleStage, getWalkthrough } from '$lib/data/index.js';

export function entries() {
  return pitfalls.map((p) => ({ slug: p.id }));
}

export function load({ params }) {
  const pitfall = getPitfall(params.slug);
  if (!pitfall) throw error(404, `Unknown pitfall: ${params.slug}`);

  const related = (pitfall.relatedTo ?? []).map((r) => {
    let label = r.id;
    if (r.type === 'vi') label = getVi(r.id)?.canonicalName ?? r.id;
    else if (r.type === 'ui-surface') label = getSurface(r.id)?.label ?? r.id;
    else if (r.type === 'lifecycle-stage') label = getLifecycleStage(r.id)?.label ?? r.id;
    else if (r.type === 'walkthrough') label = getWalkthrough(r.id)?.title ?? r.id;
    return { ...r, label };
  });

  return { pitfall, related };
}
