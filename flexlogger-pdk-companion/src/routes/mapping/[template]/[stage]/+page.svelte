<script>
  import { base } from '$app/paths';
  import Xref from '$lib/components/Xref.svelte';
  import ViIcon from '$lib/components/ViIcon.svelte';

  let { data } = $props();
  const { template, stage, bdImage, bdMappings, visibleSurfaces, stageOptions, templates } = data;

  let activeKey = $state(null);

  let activeMapping = $derived(activeKey ? bdMappings.find((m) => m.key === activeKey) : null);
  let activeSurfaceId = $derived(activeMapping?.uiSurfaceId ?? null);
  let activeHotspotId = $derived(activeMapping?.uiHotspotId ?? null);

  function selectMapping(key) {
    activeKey = activeKey === key ? null : key;
  }

  function selectSurface(surfaceId) {
    // Click on a surface card jumps to the first BD mapping that targets it.
    const m = bdMappings.find((mm) => mm.uiSurfaceId === surfaceId);
    if (m) selectMapping(m.key);
  }

  function selectSurfaceHotspot(surfaceId, hotspotId) {
    const m = bdMappings.find((mm) => mm.uiSurfaceId === surfaceId && mm.uiHotspotId === hotspotId);
    if (m) selectMapping(m.key);
    else selectSurface(surfaceId);
  }

  // Build "BD-hotspot link target" map → which surface a given mapping points at.
  // Used to pulse the surface card whenever its BD hotspot is hovered.
  let mappingsBySurface = $derived.by(() => {
    const m = new Map();
    for (const mm of bdMappings) {
      if (!m.has(mm.uiSurfaceId)) m.set(mm.uiSurfaceId, []);
      m.get(mm.uiSurfaceId).push(mm);
    }
    return m;
  });

  // Pretty stage labels.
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
    Click any terminal in the LabVIEW block diagram to see which FlexLogger UI surface it controls — or click a UI surface to jump to the terminal that drives it.
    Real screenshots from <code>assets/bd-full/</code> on the left, FlexLogger UI on the right.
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

<div class="stage-grid">
  <!-- Left pane: BD image with overlaid clickable hotspots -->
  <section class="bd-pane">
    <header class="pane-head">
      <span class="pane-title">LabVIEW Block Diagram</span>
      <span class="pane-hint">click terminals →</span>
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

  <!-- Right pane: list of FlexLogger UI surfaces. Active surface expands to
       show its screenshot with the matching hotspot pulsing. -->
  <section class="ui-pane">
    <header class="pane-head">
      <span class="pane-title">FlexLogger UI Surfaces</span>
      <span class="pane-hint">← click surfaces</span>
    </header>
    <div class="surface-list">
      {#each visibleSurfaces as s (s.id)}
        {@const isActive = activeSurfaceId === s.id}
        {@const surfaceMappings = mappingsBySurface.get(s.id) ?? []}
        <div class="surface-card" class:active={isActive} class:invisible={!s.visible}>
          <button
            type="button"
            class="surface-head"
            onclick={() => selectSurface(s.id)}
            aria-pressed={isActive}
          >
            <span class="surface-icon">{s.icon ?? '◌'}</span>
            <span class="surface-label">{s.label}</span>
            <span class="surface-count">{surfaceMappings.length}</span>
          </button>

          {#if isActive}
            <div class="surface-body">
              {#if s.screenshotAsset}
                <div class="surface-img-wrap">
                  <img class="surface-img" src="{base}/{s.screenshotAsset}" alt={s.caption ?? s.label} />
                  {#each (s.hotspotRegions ?? []) as h (h.id)}
                    {@const isHotActive = activeHotspotId === h.id}
                    <button
                      type="button"
                      class="surface-hot"
                      class:active={isHotActive}
                      style="left: {h.rect[0]}%; top: {h.rect[1]}%; width: {h.rect[2]}%; height: {h.rect[3]}%;"
                      onclick={() => selectSurfaceHotspot(s.id, h.id)}
                      title={h.label}
                      aria-label={h.label}
                      aria-pressed={isHotActive}
                    ></button>
                  {/each}
                </div>
                {#if s.caption}<p class="surface-caption">{s.caption}</p>{/if}
              {:else}
                <p class="surface-where">{s.where ?? ''}</p>
              {/if}
            </div>
          {/if}
        </div>
      {/each}
    </div>
  </section>
</div>

<!-- Active-terminal info card -->
{#if activeMapping}
  <aside class="info-panel" role="status" aria-live="polite">
    <div class="info-vi-row">
      {#if activeMapping.vi}<ViIcon vi={activeMapping.vi} size="md" />{/if}
      <div class="info-vi">{activeMapping.vi?.canonicalName ?? activeMapping.viId}</div>
    </div>
    <div class="info-term">Terminal: <code>{activeMapping.terminalId}</code></div>
    <div class="info-meta">
      <Xref type="lifecycle-stage" id={activeMapping.lifecycleStage} />
      <Xref type="ui-surface" id={activeMapping.uiSurfaceId} label={activeMapping.surface?.label} />
      {#each activeMapping.templates as t (t)}<span class="tpl-badge" data-tpl={t}>{t}</span>{/each}
    </div>
    {#if activeMapping.note}<p class="info-note">{activeMapping.note}</p>{/if}
    {#if activeMapping.changeImpact}
      <div class="info-impact">
        <strong>Change impact:</strong> {activeMapping.changeImpact}
      </div>
    {/if}
    <div class="info-actions">
      <Xref type="vi" id={activeMapping.viId} label="Open VI page" />
    </div>
  </aside>
{:else}
  <p class="empty-hint">Click any terminal hotspot in the BD or any UI surface card to see the mapping detail.</p>
{/if}

<style>
  .page-head { margin-bottom: 24px; }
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

  .stage-grid {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: 16px;
    margin-bottom: 16px;
  }
  @media (max-width: 960px) {
    .stage-grid { grid-template-columns: 1fr; }
  }

  .bd-pane, .ui-pane {
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    min-height: 360px;
  }
  .pane-head {
    padding: 10px 16px;
    border-bottom: 1px solid var(--border-subtle);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .pane-title { font-size: 11px; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; color: var(--text-primary); }
  .pane-hint { font-family: var(--mono); font-size: 10px; color: var(--text-muted); }

  .bd-canvas { padding: 14px; overflow: auto; flex: 1; }
  .bd-img-wrap { position: relative; width: 100%; }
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

  .surface-list { padding: 12px; display: flex; flex-direction: column; gap: 10px; flex: 1; overflow-y: auto; }
  .surface-card { border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background: var(--bg-surface); transition: all 0.18s ease; }
  .surface-card:hover { border-color: var(--text-muted); }
  .surface-card.active {
    border-color: var(--ni-green);
    box-shadow: 0 0 0 2px rgba(0, 173, 124, 0.25), 0 0 24px rgba(0, 173, 124, 0.18);
    background: rgba(0, 173, 124, 0.04);
  }
  .surface-card.invisible { border-style: dashed; opacity: 0.7; }

  .surface-head {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 14px;
    background: transparent;
    border: none;
    color: var(--text-primary);
    font-size: 12px;
    font-weight: 700;
    text-align: left;
    cursor: pointer;
  }
  .surface-card.active .surface-head { background: rgba(0, 173, 124, 0.08); border-bottom: 1px solid var(--border-subtle); }
  .surface-icon { width: 24px; height: 24px; border-radius: 6px; background: rgba(0, 173, 124, 0.12); display: inline-flex; align-items: center; justify-content: center; font-size: 13px; flex-shrink: 0; }
  .surface-card.invisible .surface-icon { background: rgba(159, 181, 164, 0.1); }
  .surface-label { flex: 1; }
  .surface-count { font-family: var(--mono); font-size: 10px; color: var(--text-muted); padding: 1px 6px; background: rgba(255, 255, 255, 0.04); border-radius: 100px; }

  .surface-body { padding: 12px 14px 14px; }
  .surface-where { font-size: 11px; color: var(--text-muted); font-style: italic; }

  .surface-img-wrap {
    position: relative;
    display: block;
    width: 100%;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-xs);
    overflow: hidden;
    background: #fff;
  }
  .surface-img { display: block; width: 100%; height: auto; }

  .surface-hot {
    position: absolute;
    border: 2px dashed rgba(0, 173, 124, 0.55);
    border-radius: 4px;
    background: rgba(0, 173, 124, 0.06);
    cursor: pointer;
    transition: all 0.18s ease;
    padding: 0;
    z-index: 4;
  }
  .surface-hot:hover {
    background: rgba(0, 173, 124, 0.18);
    border-color: var(--ni-green);
    box-shadow: 0 0 0 3px rgba(0, 173, 124, 0.18);
  }
  .surface-hot.active {
    border-style: solid;
    border-color: var(--ni-green);
    background: rgba(0, 173, 124, 0.22);
    box-shadow: 0 0 0 3px rgba(0, 173, 124, 0.3), 0 0 18px rgba(0, 173, 124, 0.45);
    animation: bdPulse 1.4s ease-in-out infinite;
  }
  .surface-caption { margin-top: 8px; font-size: 11px; color: var(--text-muted); font-style: italic; line-height: 1.5; }

  .info-panel {
    margin-top: 4px;
    padding: 16px 18px;
    background: var(--bg-elevated);
    border: 1px solid var(--ni-green);
    border-radius: var(--radius);
  }
  .info-vi-row { display: flex; align-items: center; gap: 12px; margin-bottom: 6px; }
  .info-vi { font-family: var(--mono); font-size: 13px; color: var(--ni-green-light); }
  .info-term { font-size: 14px; font-weight: 600; color: var(--text-primary); margin-bottom: 10px; }
  .info-term code { font-size: 13px; background: rgba(0, 0, 0, 0.3); padding: 2px 8px; }
  .info-meta { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; align-items: center; }
  .info-note { font-size: 13px; color: var(--text-secondary); line-height: 1.6; max-width: 70ch; }
  .info-impact {
    margin-top: 10px;
    padding: 10px 12px;
    background: rgba(245, 212, 0, 0.06);
    border-left: 2px solid var(--lv-yellow);
    border-radius: 0 4px 4px 0;
    font-size: 12px;
    color: var(--text-secondary);
    line-height: 1.5;
  }
  .info-impact strong { color: var(--lv-yellow); }
  .info-actions { margin-top: 12px; display: flex; gap: 6px; flex-wrap: wrap; }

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
