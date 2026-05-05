import { error } from '@sveltejs/kit';
import { mappings, getVi, getSurface } from '$lib/data/index.js';

const TEMPLATES = ['producer', 'calculation', 'consumer'];
const STAGES = ['initialize', 'configure-session', 'process', 'cleanup'];

// Block-diagram image per (template, stage). Cleanup uses the consumer BD —
// the legacy notes that the cleanup pattern is shared across templates.
const BD_IMAGE = {
  producer: {
    initialize: 'assets/bd-full/producer_initialize.png',
    'configure-session': 'assets/bd-full/producer_configure-session.png',
    process: 'assets/bd-full/producer_process.png',
    cleanup: 'assets/bd-full/consumer_cleanup.png'
  },
  calculation: {
    initialize: 'assets/bd-full/calculation_initialize.png',
    'configure-session': 'assets/bd-full/calculation_configure-session.png',
    process: 'assets/bd-full/calculation_process.png',
    cleanup: 'assets/bd-full/consumer_cleanup.png'
  },
  consumer: {
    initialize: 'assets/bd-full/consumer_initialize.png',
    'configure-session': 'assets/bd-full/consumer_configure-session.png',
    process: 'assets/bd-full/consumer_process.png',
    cleanup: 'assets/bd-full/consumer_cleanup.png'
  }
};

/**
 * Enumerate (template, stage) combos for which we actually have BD coordinates.
 * Driving from the data — not a hardcoded list — keeps the prerendered routes
 * in sync with mappings.json automatically.
 */
export function entries() {
  const seen = new Set();
  for (const m of mappings) {
    for (const c of m.bdCoordinates ?? []) {
      seen.add(`${c.template}/${c.stage}`);
    }
  }
  return [...seen]
    .sort()
    .map((s) => {
      const [template, stage] = s.split('/');
      return { template, stage };
    });
}

export function load({ params }) {
  const { template, stage } = params;
  if (!TEMPLATES.includes(template) || !STAGES.includes(stage)) {
    throw error(404, `Unknown template/stage combination: ${template}/${stage}`);
  }
  const bdImage = BD_IMAGE[template]?.[stage];
  if (!bdImage) throw error(404, `No BD image for ${template}/${stage}`);

  // Mappings whose bdCoordinates include an entry matching this (template, stage).
  // Each mapping gets a stable key for click-state lookup.
  const bdMappings = mappings
    .filter((m) => m.bdCoordinates?.some((c) => c.template === template && c.stage === stage))
    .map((m, idx) => {
      const coord = m.bdCoordinates.find((c) => c.template === template && c.stage === stage);
      return {
        key: `${m.viId}__${m.terminalId}__${m.uiSurfaceId}__${m.uiHotspotId ?? 'root'}__${idx}`,
        viId: m.viId,
        terminalId: m.terminalId,
        uiSurfaceId: m.uiSurfaceId,
        uiHotspotId: m.uiHotspotId ?? null,
        lifecycleStage: m.lifecycleStage,
        templates: m.templates,
        note: m.note ?? null,
        changeImpact: m.changeImpact ?? null,
        bdRect: coord.rect,
        vi: getVi(m.viId),
        surface: getSurface(m.uiSurfaceId)
      };
    });

  // Distinct surfaces that the right pane should render, in first-encounter order.
  const surfaceOrder = [];
  const surfaceSeen = new Set();
  for (const m of bdMappings) {
    if (m.surface && !surfaceSeen.has(m.surface.id)) {
      surfaceOrder.push(m.surface);
      surfaceSeen.add(m.surface.id);
    }
  }

  // Available stage selector options (only stages with BD coords for this template).
  const availableStagesForTemplate = new Set();
  for (const m of mappings) {
    for (const c of m.bdCoordinates ?? []) {
      if (c.template === template) availableStagesForTemplate.add(c.stage);
    }
  }
  const stageOptions = STAGES.filter((s) => availableStagesForTemplate.has(s));

  return {
    template,
    stage,
    bdImage,
    bdMappings,
    visibleSurfaces: surfaceOrder,
    stageOptions,
    templates: TEMPLATES
  };
}
