import { error } from '@sveltejs/kit';
import { surfaces, getSurface, mappingsForSurface, getVi, pitfallsMatching } from '$lib/data/index.js';

/** Strip fedBy refs whose VI does not exist — keeps the build resilient to data drift. */
function pruneFedBy(surface) {
  if (!surface.hotspotRegions) return surface;
  return {
    ...surface,
    hotspotRegions: surface.hotspotRegions.map((h) => ({
      ...h,
      fedBy: (h.fedBy ?? []).filter((ref) => {
        const viId = ref.split(':')[0];
        return getVi(viId) !== null;
      })
    }))
  };
}

export function entries() {
  return surfaces.map((s) => ({ slug: s.id }));
}

export function load({ params }) {
  const raw = getSurface(params.slug);
  if (!raw) throw error(404, `Unknown surface: ${params.slug}`);
  const surface = pruneFedBy(raw);

  // Group mappings by viId for cleaner rendering ("VI X feeds these hotspots ...").
  const surfaceMappings = mappingsForSurface(surface.id);
  const groupedByVi = new Map();
  for (const m of surfaceMappings) {
    if (!groupedByVi.has(m.viId)) groupedByVi.set(m.viId, { vi: getVi(m.viId), mappings: [] });
    groupedByVi.get(m.viId).mappings.push(m);
  }
  const fedByVis = [...groupedByVi.values()];

  const relatedPitfalls = pitfallsMatching({ surfaceId: surface.id });

  return { surface, fedByVis, relatedPitfalls };
}
