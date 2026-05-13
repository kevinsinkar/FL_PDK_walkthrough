<script>
  import { base } from '$app/paths';
  import Xref from '$lib/components/Xref.svelte';
  import ViIcon from '$lib/components/ViIcon.svelte';
  import { getPitfall, pitfallsMatching } from '$lib/data/index.js';

  let { data } = $props();
  const { template, stage, bdImage, bdMappings, stageOptions, templates } = data;

  // Default to the first mapping so the bottom area shows real content on
  // first paint — the developer doesn't need to discover the interaction.
  let activeKey = $state(bdMappings[0]?.key ?? null);

  let activeMapping = $derived(activeKey ? bdMappings.find((m) => m.key === activeKey) : null);
  let activeSurface = $derived(activeMapping?.surface ?? null);
  let activeHotspotId = $derived(activeMapping?.uiHotspotId ?? null);
  let activeHotspot = $derived(
    activeSurface?.hotspotRegions?.find((h) => h.id === activeHotspotId) ?? null
  );

  // Suppress the overlay boxes when the current screenshot isn't what the
  // hotspot rects were calibrated against — otherwise the boxes land on the
  // wrong pixels and mislead the dev.
  let hotspotsAligned = $derived(
    !!activeSurface?.screenshotAsset
      && (!activeSurface.hotspotsAlignedWith
          || activeSurface.hotspotsAlignedWith === activeSurface.screenshotAsset)
  );

  // Pitfalls relevant to the current VI (used to surface inline callouts).
  let relevantPitfalls = $derived(
    activeMapping
      ? pitfallsMatching({ viId: activeMapping.viId, lifecycleStage: activeMapping.lifecycleStage })
      : []
  );

  function selectMapping(key) {
    activeKey = key;
  }

  // Pretty stage labels for the selector.
  const STAGE_LABEL = {
    initialize: 'Initialize',
    'configure-session': 'Configure Session',
    process: 'Process',
    cleanup: 'Cleanup'
  };
</script>

<svelte:head>
  <title>BD &harr; UI · {template}/{stage} — FlexLogger PDK Companion</title>
</svelte:head>

<header class="page-head">
  <span class="eyebrow">Block Diagram &harr; FlexLogger UI</span>
  <h1>BD &harr; UI Mapping</h1>
  <p class="lede">
    Click any terminal in the LabVIEW block diagram above to see the FlexLogger UI surface it produces and an explanation of what that terminal controls.
  </p>

  <nav class="selectors" aria-label="Template and stage selector">
    <div class="seg">
      <span class="seg-label">Template</span>
      {#each templates as t (t)}
        <a
          class="seg-btn"
          class:active={t === template}
          data-tpl={t}
          href="{base}/mapping/{t}/{stage}"
        >{t}</a>
      {/each}
    </div>
    <div class="seg">
      <span class="seg-label">Stage</span>
      {#each stageOptions as s (s)}
        <a
          class="seg-btn"
          class:active={s === stage}
          href="{base}/mapping/{template}/{s}"
        >{STAGE_LABEL[s]}</a>
      {/each}
    </div>
  </nav>
</header>

<!-- Top: full-width block diagram with clickable hotspots -->
<section class="bd-pane">
  <header class="pane-head">
    <span class="pane-title">LabVIEW Block Diagram</span>
    <span class="pane-hint">click a terminal &darr;</span>
  </header>
  <div class="bd-canvas">
    <div class="bd-img-wrap">
      <img class="bd-img" src="{base}/{bdImage}" alt="LabVIEW block diagram for {template} {STAGE_LABEL[stage]}" />
      {#each bdMappings as m (m.key)}
        <button
          type="button"
          class="bd-hot"
          class:active={activeKey === m.key}
          class:invisible={!m.surface?.visible}
          style="left: {m.bdRect[0]}%; top: {m.bdRect[1]}%; width: {m.bdRect[2]}%; height: {m.bdRect[3]}%;"
          onclick={() => selectMapping(m.key)}
          title="{m.vi?.canonicalName ?? m.viId} — {m.terminalId} → {m.surface?.label ?? m.uiSurfaceId}"
          aria-label="Terminal {m.terminalId} on {m.vi?.canonicalName ?? m.viId}"
          aria-pressed={activeKey === m.key}
        ></button>
      {/each}
    </div>
  </div>
</section>

<!-- Bottom: two columns — FL surface left, explanation right -->
{#if activeMapping}
  <div class="detail-grid">
    <!-- Left column: the FlexLogger UI surface that this terminal produces -->
    <section class="fl-pane">
      <header class="pane-head">
        <span class="pane-title">FlexLogger UI</span>
        <span class="pane-hint">{activeSurface?.label ?? '—'}</span>
      </header>
      <div class="fl-body">
        {#if activeSurface && !activeSurface.visible}
          <div class="fl-empty">
            <span class="fl-empty-icon">◌</span>
            <p>
              This terminal carries data through plug-in dataflow but does <strong>not</strong> produce an operator-visible widget. (Class wire, error cluster, or internal handoff.)
            </p>
          </div>
        {:else if activeSurface?.screenshotAsset}
          <div class="fl-img-wrap">
            <img class="fl-img" src="{base}/{activeSurface.screenshotAsset}" alt={activeSurface.caption ?? activeSurface.label} />
            {#if hotspotsAligned}
              {#each activeSurface.hotspotRegions ?? [] as h (h.id)}
                <div
                  class="fl-hot"
                  class:active={activeHotspotId === h.id}
                  style="left: {h.rect[0]}%; top: {h.rect[1]}%; width: {h.rect[2]}%; height: {h.rect[3]}%;"
                  title={h.label}
                  aria-label={h.label}
                ></div>
              {/each}
            {/if}
          </div>
          {#if hotspotsAligned && activeHotspot}
            <p class="fl-hot-label"><strong>Highlighted:</strong> {activeHotspot.label}</p>
          {:else if !hotspotsAligned && activeHotspot}
            <p class="fl-hot-label" data-warn>
              <strong>Region:</strong> {activeHotspot.label}
              <em>(overlay suppressed — screenshot above is a stand-in; live capture pending)</em>
            </p>
          {/if}
          {#if activeSurface.caption}<p class="fl-caption">{activeSurface.caption}</p>{/if}
        {:else}
          <div class="fl-empty">
            <span class="fl-empty-icon">{activeSurface?.icon ?? '◌'}</span>
            <p>{activeSurface?.where ?? 'No screenshot available for this surface yet.'}</p>
          </div>
        {/if}
      </div>
    </section>

    <!-- Right column: VI explanation -->
    <section class="explain-pane">
      <header class="pane-head">
        <span class="pane-title">VI &amp; Terminal Explanation</span>
        <span class="pane-hint">{activeMapping.terminalId}</span>
      </header>
      <div class="explain-body">
        <div class="explain-vi-head">
          {#if activeMapping.vi}<ViIcon vi={activeMapping.vi} size="lg" />{/if}
          <div class="explain-vi-text">
            <div class="explain-vi-name">{activeMapping.vi?.canonicalName ?? activeMapping.viId}</div>
            <div class="explain-vi-term">Terminal: <code>{activeMapping.terminalId}</code></div>
          </div>
        </div>

        <div class="explain-meta">
          <Xref type="lifecycle-stage" id={activeMapping.lifecycleStage} />
          {#if activeMapping.vi}
            <span class="cat-pill">{activeMapping.vi.category.replace('-', ' ')}</span>
          {/if}
          {#each activeMapping.templates as t (t)}<span class="tpl-badge" data-tpl={t}>{t}</span>{/each}
        </div>

        {#if activeMapping.vi?.summary}
          <section class="explain-section">
            <span class="eyebrow">What this VI does</span>
            <p>{activeMapping.vi.summary}</p>
          </section>
        {/if}

        {#if activeMapping.note}
          <section class="explain-section">
            <span class="eyebrow">
              How <code>{activeMapping.terminalId}</code> shows up in
              {activeSurface?.label ?? 'FlexLogger'}
            </span>
            <p>{activeMapping.note}</p>
            {#if activeHotspot}
              <p class="explain-hotspot-hint">Maps to the <em>{activeHotspot.label}</em> region highlighted on the left.</p>
            {/if}
          </section>
        {/if}

        {#if activeMapping.changeImpact}
          <div class="explain-impact">
            <strong>Change impact:</strong> {activeMapping.changeImpact}
          </div>
        {/if}

        {#if activeMapping.vi?.warnings?.length}
          <section class="explain-section">
            <span class="eyebrow">Watch out for</span>
            <ul class="explain-list">
              {#each activeMapping.vi.warnings as w, i (i)}
                <li class="explain-warn">{w}</li>
              {/each}
            </ul>
          </section>
        {/if}

        {#if activeMapping.vi?.tips?.length}
          <section class="explain-section">
            <span class="eyebrow">Tips</span>
            <ul class="explain-list">
              {#each activeMapping.vi.tips as t, i (i)}
                <li class="explain-tip">{t}</li>
              {/each}
            </ul>
          </section>
        {/if}

        {#if relevantPitfalls.length}
          <section class="explain-section">
            <span class="eyebrow">Related pitfalls</span>
            <ul class="explain-list-plain">
              {#each relevantPitfalls as p (p.id)}
                <li>
                  <span class="sev sev-{p.severity}">{p.severity}</span>
                  <Xref type="pitfall" id={p.id} label={p.title} />
                </li>
              {/each}
            </ul>
          </section>
        {/if}

        <div class="explain-actions">
          <Xref type="vi" id={activeMapping.viId} label="Open VI page" />
          {#if activeSurface}
            <Xref type="ui-surface" id={activeMapping.uiSurfaceId} label="Open {activeSurface.label}" />
          {/if}
        </div>
      </div>
    </section>
  </div>
{:else}
  <p class="empty-hint">No mappings have BD coordinates for this template/stage yet.</p>
{/if}

<style>
  .page-head { margin-bottom: 20px; }
  h1 { font-size: 24px; font-weight: 700; margin: 6px 0 8px; letter-spacing: -0.4px; }
  .lede { color: var(--text-secondary); font-size: 13px; max-width: 70ch; margin-bottom: 16px; }

  .selectors { display: flex; flex-wrap: wrap; gap: 16px; }
  .seg { display: inline-flex; gap: 1px; padding: 2px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); align-items: center; }
  .seg-label { font-family: var(--mono); font-size: 10px; letter-spacing: 0.6px; text-transform: uppercase; color: var(--text-muted); padding: 0 8px; }
  .seg-btn { padding: 6px 12px; font-size: 12px; font-weight: 600; color: var(--text-secondary); border-radius: var(--radius-xs); border: none !important; }
  .seg-btn:hover { color: var(--text-primary); background: rgba(255, 255, 255, 0.04); }
  .seg-btn.active { background: var(--bg-elevated); color: var(--text-primary); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4); }
  .seg-btn.active[data-tpl="producer"]   { color: var(--ni-green-light); }
  .seg-btn.active[data-tpl="calculation"] { color: var(--calc-blue-light); }
  .seg-btn.active[data-tpl="consumer"]   { color: var(--lv-orange-light); }

  /* ──────── shared pane chrome ──────── */
  .bd-pane, .fl-pane, .explain-pane {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .pane-head {
    padding: 10px 16px;
    border-bottom: 1px solid var(--border-subtle);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .pane-title { font-size: 11px; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; color: var(--text-primary); }
  .pane-hint { font-family: var(--mono); font-size: 10px; color: var(--text-muted); }

  /* ──────── BD pane (top, full width) ──────── */
  .bd-pane { margin-bottom: 16px; }
  .bd-canvas { padding: 14px; overflow: auto; }
  .bd-img-wrap { position: relative; width: 100%; max-width: 1100px; margin: 0 auto; }
  .bd-img { display: block; width: 100%; height: auto; border-radius: var(--radius-xs); border: 1px solid var(--border-subtle); background: #fff; }

  .bd-hot {
    position: absolute;
    border: 2px dashed rgba(0, 173, 124, 0.55);
    border-radius: 4px;
    background: rgba(0, 173, 124, 0.06);
    cursor: pointer;
    transition: all 0.18s ease;
    padding: 0;
    z-index: 4;
  }
  .bd-hot:hover {
    background: rgba(0, 173, 124, 0.18);
    border-color: var(--ni-green);
    box-shadow: 0 0 0 3px rgba(0, 173, 124, 0.18);
  }
  .bd-hot.invisible { border-color: rgba(159, 181, 164, 0.45); background: rgba(159, 181, 164, 0.04); }
  .bd-hot.invisible:hover { border-color: var(--text-secondary); background: rgba(159, 181, 164, 0.14); }
  .bd-hot.active {
    border-style: solid;
    border-color: var(--ni-green);
    background: rgba(0, 173, 124, 0.22);
    box-shadow: 0 0 0 3px rgba(0, 173, 124, 0.3), 0 0 18px rgba(0, 173, 124, 0.45);
    animation: bdPulse 1.4s ease-in-out infinite;
  }
  .bd-hot.invisible.active {
    border-color: var(--text-secondary);
    background: rgba(159, 181, 164, 0.2);
    box-shadow: 0 0 0 3px rgba(159, 181, 164, 0.25);
  }
  @keyframes bdPulse {
    0%, 100% { box-shadow: 0 0 0 3px rgba(0, 173, 124, 0.3), 0 0 18px rgba(0, 173, 124, 0.45); }
    50%      { box-shadow: 0 0 0 5px rgba(0, 173, 124, 0.4), 0 0 26px rgba(0, 173, 124, 0.6); }
  }

  /* ──────── Detail grid: FL surface (left) + explanation (right) ──────── */
  .detail-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 16px;
    align-items: start;
  }
  @media (max-width: 960px) {
    .detail-grid { grid-template-columns: 1fr; }
  }

  /* ──── Left column: FL surface ──── */
  .fl-body { padding: 14px; }
  .fl-img-wrap {
    position: relative;
    display: block;
    width: 100%;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-xs);
    overflow: hidden;
    background: #fff;
  }
  .fl-img { display: block; width: 100%; height: auto; }
  .fl-hot {
    position: absolute;
    border: 2px dashed rgba(0, 173, 124, 0.45);
    border-radius: 4px;
    background: rgba(0, 173, 124, 0.04);
    pointer-events: none;
    transition: all 0.18s ease;
    z-index: 4;
  }
  .fl-hot.active {
    border-style: solid;
    border-color: var(--ni-green);
    background: rgba(0, 173, 124, 0.22);
    box-shadow: 0 0 0 3px rgba(0, 173, 124, 0.3), 0 0 18px rgba(0, 173, 124, 0.45);
    animation: bdPulse 1.4s ease-in-out infinite;
  }
  .fl-hot-label { margin-top: 10px; font-size: 12px; color: var(--text-secondary); }
  .fl-hot-label strong { color: var(--ni-green-light); }
  .fl-hot-label[data-warn] { padding: 8px 10px; border-radius: var(--radius-xs); background: rgba(245, 212, 0, 0.06); border-left: 2px solid var(--lv-yellow); }
  .fl-hot-label[data-warn] strong { color: var(--lv-yellow); }
  .fl-hot-label[data-warn] em { display: block; margin-top: 2px; font-size: 11px; color: var(--text-muted); font-style: italic; }
  .fl-caption { margin-top: 8px; font-size: 11px; color: var(--text-muted); font-style: italic; line-height: 1.5; }

  .fl-empty {
    padding: 28px 18px;
    text-align: center;
    background: repeating-linear-gradient(135deg,
      rgba(159, 181, 164, 0.04) 0 12px,
      rgba(159, 181, 164, 0.08) 12px 24px);
    border: 1px dashed var(--border-subtle);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: 13px;
    line-height: 1.6;
  }
  .fl-empty-icon { font-size: 28px; display: block; margin-bottom: 8px; color: var(--text-muted); }

  /* ──── Right column: explanation ──── */
  .explain-body { padding: 16px 18px; display: flex; flex-direction: column; gap: 14px; }

  .explain-vi-head { display: flex; align-items: center; gap: 14px; }
  .explain-vi-text { min-width: 0; flex: 1; }
  .explain-vi-name {
    font-family: var(--mono);
    font-size: 14px;
    color: var(--ni-green-light);
    font-weight: 600;
    word-break: break-word;
    line-height: 1.3;
  }
  .explain-vi-term { font-size: 12px; color: var(--text-secondary); margin-top: 4px; }
  .explain-vi-term code { font-size: 11px; }

  .explain-meta { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .cat-pill {
    font-family: var(--mono);
    font-size: 10px;
    text-transform: lowercase;
    color: var(--text-secondary);
    padding: 2px 8px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border-subtle);
    border-radius: 100px;
  }

  .explain-section { display: flex; flex-direction: column; gap: 6px; }
  .explain-section .eyebrow { color: var(--text-muted); }
  .explain-section p { font-size: 13px; line-height: 1.65; color: var(--text-secondary); }
  .explain-section p code { font-size: 12px; }
  .explain-hotspot-hint { font-size: 12px !important; font-style: italic; color: var(--text-muted) !important; }

  .explain-impact {
    padding: 10px 14px;
    background: rgba(245, 212, 0, 0.06);
    border-left: 2px solid var(--lv-yellow);
    border-radius: 0 4px 4px 0;
    font-size: 12.5px;
    color: var(--text-secondary);
    line-height: 1.55;
  }
  .explain-impact strong { color: var(--lv-yellow); }

  .explain-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  .explain-list li {
    font-size: 12.5px;
    line-height: 1.55;
    padding: 8px 12px;
    border-radius: var(--radius-xs);
  }
  .explain-warn {
    background: rgba(227, 91, 57, 0.06);
    border-left: 2px solid var(--severity-critical);
    color: var(--text-secondary);
  }
  .explain-tip {
    background: rgba(0, 75, 141, 0.06);
    border-left: 2px solid var(--severity-info);
    color: var(--text-secondary);
  }

  .explain-list-plain { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  .explain-list-plain li { display: flex; align-items: center; gap: 8px; font-size: 12.5px; }

  .explain-actions {
    margin-top: 4px;
    padding-top: 12px;
    border-top: 1px solid var(--border-subtle);
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .empty-hint {
    margin-top: 4px;
    padding: 16px 18px;
    background: var(--bg-card);
    border: 1px dashed var(--border-subtle);
    border-radius: var(--radius);
    color: var(--text-muted);
    font-size: 12px;
    text-align: center;
  }
</style>
