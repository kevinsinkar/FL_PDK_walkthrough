<script>
  import { base } from '$app/paths';
  import Xref from '$lib/components/Xref.svelte';

  let { data } = $props();
  const { surface, fedByVis, relatedPitfalls } = data;

  // Resolve asset path through the configured base path so the same source
  // works under local dev (base = "") and project-page deploy (base = "/repo").
  const screenshotSrc = surface.screenshotAsset
    ? `${base}/${surface.screenshotAsset}`
    : null;
</script>

<svelte:head>
  <title>{surface.label} — FlexLogger PDK Companion</title>
</svelte:head>

<article>
  <header>
    <span class="eyebrow">UI surface · {surface.visible ? 'visible' : 'internal'}</span>
    <h1>
      {#if surface.icon}<span class="icon">{surface.icon}</span>{/if}
      {surface.label}
    </h1>
    {#if surface.where}<p class="where">{surface.where}</p>{/if}
  </header>

  {#if screenshotSrc}
    <figure class="screenshot-wrap">
      <img src={screenshotSrc} alt={surface.caption ?? surface.label} loading="eager" />
      {#if surface.caption}<figcaption>{surface.caption}</figcaption>{/if}
    </figure>
  {/if}

  {#if surface.hotspotRegions?.length}
    <section>
      <h2 class="eyebrow">Hotspots</h2>
      <ul class="hotspots">
        {#each surface.hotspotRegions as h (h.id)}
          <li>
            <code>{h.id}</code>
            <span class="dim">·</span>
            <span>{h.label}</span>
            {#if h.fedBy?.length}
              <div class="fed-by">
                <span class="eyebrow">Fed by:</span>
                {#each h.fedBy as ref (ref)}
                  {#if ref.includes(':')}
                    <Xref type="vi" id={ref.split(':')[0]} label={ref} />
                  {:else}
                    <code>{ref}</code>
                  {/if}
                {/each}
              </div>
            {/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if fedByVis.length}
    <section>
      <h2 class="eyebrow">VIs that affect this surface</h2>
      <ul class="vi-list">
        {#each fedByVis as group (group.vi?.id ?? 'unknown')}
          <li>
            <Xref type="vi" id={group.vi?.id ?? 'unknown'} label={group.vi?.canonicalName ?? group.vi?.id} />
            <ul class="terminal-list">
              {#each group.mappings as m (m.terminalId + ':' + m.lifecycleStage + ':' + m.templates.join(','))}
                <li>
                  <code>{m.terminalId}</code>
                  <span class="dim">·</span>
                  <Xref type="lifecycle-stage" id={m.lifecycleStage} />
                  {#each m.templates as t (t)}<span class="tpl-badge" data-tpl={t}>{t}</span>{/each}
                </li>
              {/each}
            </ul>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if relatedPitfalls.length}
    <section>
      <h2 class="eyebrow">Related pitfalls</h2>
      <ul class="pitfalls">
        {#each relatedPitfalls as p (p.id)}
          <li><span class="sev sev-{p.severity}">{p.severity}</span> <Xref type="pitfall" id={p.id} label={p.title} /></li>
        {/each}
      </ul>
    </section>
  {/if}
</article>

<style>
  article { max-width: 920px; }
  header { margin-bottom: 18px; }
  h1 { font-size: 24px; font-weight: 700; margin: 6px 0 8px; letter-spacing: -0.4px; display: flex; align-items: center; gap: 10px; }
  .icon { font-size: 22px; }
  .where { color: var(--text-secondary); font-size: 13px; max-width: 70ch; }

  figure.screenshot-wrap { margin: 16px 0 24px; padding: 0; border: 1px solid var(--border-subtle); border-radius: var(--radius); overflow: hidden; background: #fff; }
  figure.screenshot-wrap img { display: block; width: 100%; height: auto; }
  figure.screenshot-wrap figcaption { font-size: 12px; color: var(--text-muted); padding: 10px 14px; background: var(--bg-card); border-top: 1px solid var(--border-subtle); }

  section { margin-bottom: 24px; }

  ul.hotspots, ul.vi-list, ul.pitfalls { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
  ul.hotspots li { padding: 10px 14px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); font-size: 13px; }
  ul.hotspots li code { font-size: 11px; }
  ul.hotspots li .fed-by { margin-top: 6px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 12px; }
  .dim { color: var(--text-muted); }

  ul.vi-list > li { padding: 12px 14px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); }
  ul.terminal-list { list-style: none; padding: 8px 0 0 16px; margin: 0; display: flex; flex-direction: column; gap: 6px; font-size: 12px; }
  ul.terminal-list li { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }

  ul.pitfalls li { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background: var(--bg-card); }
</style>
