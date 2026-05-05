<script>
  import { base } from '$app/paths';
  import { workspace, TEMPLATE_LABELS } from '$lib/stores/workspace.svelte.js';
  import Xref from '$lib/components/Xref.svelte';
  import ViCard from '$lib/components/ViCard.svelte';

  let { data } = $props();
  const { counts, walkthroughs, pitfalls, lifecycleStages, surfaces, visByCategory } = data;

  const CATEGORY_LABELS = {
    common: 'Common',
    'channel-management': 'Channel Management',
    'channel-creation': 'Channel Creation',
    'plugin-param': 'Plug-in Parameters',
    'channel-param': 'Channel Parameters',
    data: 'Data Read / Write',
    advanced: 'Advanced'
  };

  let visibleWalkthroughs = $derived(
    workspace.template
      ? walkthroughs.filter((w) => w.template === workspace.template)
      : walkthroughs
  );

  let visiblePitfalls = $derived(
    pitfalls.filter((p) => workspace.appliesTo({ templates: p.templates, resamplingModes: p.resamplingModes }))
  );
</script>

<svelte:head>
  <title>FlexLogger PDK Companion</title>
</svelte:head>

<section class="hero">
  <span class="eyebrow">Companion v0.1 · spine</span>
  <h1>FlexLogger PDK Companion</h1>
  <p class="lede">
    Speed-to-answer reference for an active plug-in developer.
    {#if !workspace.isConfigured}
      <strong>Pick a template above</strong> to filter pitfalls, walkthroughs, and mappings to the work you're actually doing.
    {:else}
      Filtered to <strong>{TEMPLATE_LABELS[workspace.template]}</strong>{#if workspace.resamplingMode} · {workspace.resamplingMode}{/if}.
    {/if}
  </p>
  <ul class="counts">
    <li><strong>{counts.vis}</strong> VIs</li>
    <li><strong>{counts.surfaces}</strong> UI surfaces</li>
    <li><strong>{counts.mappings}</strong> mappings</li>
    <li><strong>{counts.pitfalls}</strong> pitfalls</li>
    <li><strong>{counts.walkthroughs}</strong> walkthroughs</li>
  </ul>
</section>

<section>
  <h2 class="section-title">Plug-in lifecycle</h2>
  <p class="section-desc">FlexLogger drives a five-stage state machine. Click any stage to see every VI, mapping, and pitfall that touches it.</p>
  <div class="lifecycle-row">
    {#each lifecycleStages as s (s.id)}
      <a class="lc-card" href="{base}/lifecycle/{s.id}">
        <span class="lc-order">{s.order}</span>
        <strong>{s.label}</strong>
        <code>{s.vi}</code>
        <span class="lc-cadence">{s.cadence === 'loop' ? '↻ loop' : s.cadence === 'repeat' ? '⤺ repeat' : 'once'}</span>
      </a>
    {/each}
  </div>
</section>

<section>
  <h2 class="section-title">Block Diagram &harr; FlexLogger UI</h2>
  <p class="section-desc">Click any terminal in a real LabVIEW block diagram to see the FlexLogger UI surface it controls — and vice versa.</p>
  <div class="bd-row">
    <a class="bd-tile" data-tpl={workspace.template === 'command' ? 'producer' : (workspace.template ?? 'producer')} href="{base}/mapping/{workspace.template === 'command' ? 'producer' : (workspace.template ?? 'producer')}/initialize">
      <span class="bd-tile-icon">📋 → 🖥️</span>
      <strong>Open the BD &harr; UI viewer</strong>
      <span class="bd-tile-sub">{workspace.template ? `Filtered to ${TEMPLATE_LABELS[workspace.template]} · Initialize` : 'Producer · Initialize (default)'}</span>
    </a>
  </div>
</section>

<section>
  <h2 class="section-title">{workspace.template ? `${TEMPLATE_LABELS[workspace.template]} walkthrough` : 'Walkthroughs'}</h2>
  <div class="card-grid">
    {#each visibleWalkthroughs as w (w.id)}
      <a class="wt-card" href="{base}/walkthrough/{w.id}">
        <span class="tpl-badge" data-tpl={w.template}>{w.template}</span>
        <h3>{w.title}</h3>
        {#if w.subtitle}<p>{w.subtitle}</p>{/if}
        <span class="wt-step-count">{w.steps.length} steps</span>
      </a>
    {/each}
  </div>
</section>

<section>
  <h2 class="section-title">Pitfalls{#if workspace.template} for {TEMPLATE_LABELS[workspace.template]}{/if}</h2>
  <p class="section-desc">{visiblePitfalls.length} of {counts.pitfalls} pitfalls match your workspace.</p>
  <ul class="pitfalls">
    {#each visiblePitfalls as p (p.id)}
      <li>
        <span class="sev sev-{p.severity}">{p.severity}</span>
        <Xref type="pitfall" id={p.id} label={p.title} />
      </li>
    {/each}
  </ul>
</section>

<section>
  <h2 class="section-title">FlexLogger UI surfaces</h2>
  <div class="surface-grid">
    {#each surfaces as s (s.id)}
      <a class="surface-card" href="{base}/ui/{s.id}">
        {#if s.icon}<span class="surface-icon">{s.icon}</span>{/if}
        <strong>{s.label}</strong>
      </a>
    {/each}
  </div>
</section>

<section>
  <h2 class="section-title">VI toolbox</h2>
  <p class="section-desc">
    {counts.vis} VIs from <code>View &rarr; Functions Palette &rarr; FlexLogger</code>, grouped by palette category.
    Icons are the actual LabVIEW palette glyphs — click any tile to open the VI's spec sheet.
  </p>
  {#each Object.entries(visByCategory) as [cat, list] (cat)}
    <div class="cat-group">
      <h3 class="cat-heading">
        <span class="cat-name">{CATEGORY_LABELS[cat] ?? cat}</span>
        <span class="cat-count">{list.length}</span>
      </h3>
      <div class="vi-grid">
        {#each list as v (v.id)}
          <ViCard vi={v} />
        {/each}
      </div>
    </div>
  {/each}
</section>

<style>
  .hero { margin-bottom: 36px; }
  h1 { font-size: 28px; font-weight: 700; margin: 6px 0 8px; letter-spacing: -0.4px; }
  .lede { color: var(--text-secondary); max-width: 70ch; font-size: 14px; line-height: 1.6; }
  ul.counts { list-style: none; padding: 0; margin-top: 16px; display: flex; flex-wrap: wrap; gap: 24px; font-size: 12px; color: var(--text-muted); }
  ul.counts strong { color: var(--ni-green-light); font-size: 18px; font-weight: 700; margin-right: 4px; }

  .section-title { font-size: 16px; font-weight: 700; margin: 0 0 6px; letter-spacing: -0.2px; }
  .section-desc { font-size: 12px; color: var(--text-muted); margin-bottom: 14px; }

  section { margin-bottom: 36px; }

  .lifecycle-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 8px; }

  .bd-row { display: grid; grid-template-columns: 1fr; gap: 8px; }
  .bd-tile { display: flex; flex-direction: column; gap: 6px; padding: 18px 22px; background: linear-gradient(135deg, rgba(0, 173, 124, 0.08), rgba(0, 75, 141, 0.06)); border: 1px solid var(--border-subtle); border-radius: var(--radius); transition: all var(--transition); border-bottom-color: transparent !important; }
  .bd-tile:hover { border-color: var(--ni-green); background: linear-gradient(135deg, rgba(0, 173, 124, 0.15), rgba(0, 75, 141, 0.1)); }
  .bd-tile-icon { font-size: 18px; letter-spacing: 4px; }
  .bd-tile strong { font-size: 15px; }
  .bd-tile-sub { font-size: 12px; color: var(--text-muted); font-family: var(--mono); }
  .lc-card { display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); transition: all var(--transition); border-bottom-color: transparent !important; }
  .lc-card:hover { border-color: var(--ni-green); background: var(--bg-card-hover); }
  .lc-order { font-family: var(--mono); font-size: 10px; color: var(--text-muted); }
  .lc-card strong { font-size: 13px; }
  .lc-card code { font-size: 10px; color: var(--text-muted); background: transparent; padding: 0; }
  .lc-cadence { font-size: 10px; color: var(--ni-green-light); font-family: var(--mono); }

  .wt-card { display: flex; flex-direction: column; gap: 8px; padding: 16px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius); transition: all var(--transition); border-bottom-color: transparent !important; }
  .wt-card:hover { border-color: var(--ni-green); background: var(--bg-card-hover); }
  .wt-card h3 { font-size: 15px; font-weight: 700; }
  .wt-card p { font-size: 12px; color: var(--text-secondary); line-height: 1.5; }
  .wt-step-count { font-family: var(--mono); font-size: 10px; color: var(--text-muted); align-self: flex-start; }

  ul.pitfalls { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  ul.pitfalls li { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background: var(--bg-card); font-size: 13px; }

  .surface-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; }
  .surface-card { display: flex; align-items: center; gap: 10px; padding: 12px 14px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); transition: all var(--transition); border-bottom-color: transparent !important; font-size: 13px; }
  .surface-card:hover { border-color: var(--ni-green); }
  .surface-icon { font-size: 18px; }

  .cat-group { margin-bottom: 22px; }
  .cat-heading {
    display: flex;
    align-items: baseline;
    gap: 8px;
    font-family: var(--mono);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    color: var(--text-muted);
    margin-bottom: 10px;
    padding-bottom: 6px;
    border-bottom: 1px solid var(--border-subtle);
  }
  .cat-name { color: var(--text-secondary); }
  .cat-count {
    font-size: 9px;
    font-weight: 700;
    padding: 1px 7px;
    border-radius: 100px;
    background: rgba(0, 173, 124, 0.1);
    color: var(--ni-green-light);
  }

  .vi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 8px;
  }
</style>
