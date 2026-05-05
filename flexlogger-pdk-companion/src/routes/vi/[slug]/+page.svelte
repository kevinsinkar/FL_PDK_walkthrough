<script>
  import Xref from '$lib/components/Xref.svelte';
  import ViIcon from '$lib/components/ViIcon.svelte';

  let { data } = $props();
  const { vi, viMappings, relatedPitfalls, usedInWalkthroughs, lifecycleScopeRecords } = data;
</script>

<svelte:head>
  <title>{vi.canonicalName} — FlexLogger PDK Companion</title>
</svelte:head>

<article>
  <header class="vi-header">
    <span class="eyebrow">VI · {vi.category.replace('-', ' ')}</span>
    <div class="vi-title-row">
      <ViIcon {vi} size="lg" />
      <h1>{vi.canonicalName}</h1>
    </div>
    {#if vi.altNames?.length}
      <p class="alt-names">
        Also known as: {#each vi.altNames as a, i (a)}<code>{a}</code>{#if i < vi.altNames.length - 1}, {/if}{/each}
      </p>
    {/if}
    <div class="meta">
      {#each lifecycleScopeRecords as s (s.id)}
        <Xref type="lifecycle-stage" id={s.id} label={s.label} />
      {/each}
      {#if vi.palettePath}
        <span class="palette" title="LabVIEW palette path"><kbd>{vi.palettePath}</kbd></span>
      {/if}
    </div>
  </header>

  {#if vi.summary}
    <section class="prose">
      <p>{vi.summary}</p>
    </section>
  {/if}

  {#if vi.warnings?.length}
    <section class="cautions">
      {#each vi.warnings as w, i (i)}
        <div class="caution"><span class="sev sev-critical">Warn</span> {w}</div>
      {/each}
    </section>
  {/if}

  {#if vi.tips?.length}
    <section class="tips">
      {#each vi.tips as t, i (i)}
        <div class="tip"><span class="sev sev-info">Tip</span> {t}</div>
      {/each}
    </section>
  {/if}

  {#if vi.modes?.length}
    <section>
      <h2 class="eyebrow">Modes</h2>
      <ul class="modes">
        {#each vi.modes as m (m.id)}
          <li>
            <strong>{m.label}</strong>
            {#if m.templates?.length}
              {#each m.templates as t (t)}
                <span class="tpl-badge" data-tpl={t}>{t}</span>
              {/each}
            {/if}
            {#if m.description}<p>{m.description}</p>{/if}
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  <section>
    <h2 class="eyebrow">Terminals</h2>
    <table class="terminals">
      <thead>
        <tr>
          <th>Name</th>
          <th>Direction</th>
          <th>UI surfaces</th>
          <th>Notes</th>
        </tr>
      </thead>
      <tbody>
        {#each vi.terminals as t (t.id)}
          <tr>
            <td><code>{t.name}</code></td>
            <td>{t.direction}</td>
            <td class="surfaces">
              {#each (t.uiSurfaces ?? []) as sId (sId)}<Xref type="ui-surface" id={sId} />{/each}
            </td>
            <td>
              {t.notes ?? ''}
              {#if t.changeImpact}
                <div class="impact"><strong>Change impact:</strong> {t.changeImpact}</div>
              {/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </section>

  {#if viMappings.length}
    <section>
      <h2 class="eyebrow">FlexLogger UI surfaces this VI affects</h2>
      <ul class="mappings">
        {#each viMappings as m (m.viId + ':' + m.terminalId + '->' + m.uiSurfaceId + ':' + (m.uiHotspotId ?? ''))}
          <li>
            <code>{m.terminalId}</code>
            <span class="arrow">&rarr;</span>
            <Xref type="ui-surface" id={m.uiSurfaceId} label={m.surface?.label ?? m.uiSurfaceId} />
            <span class="dim">in</span>
            <Xref type="lifecycle-stage" id={m.lifecycleStage} />
            <span class="tpl-list">
              {#each m.templates as t (t)}
                <span class="tpl-badge" data-tpl={t}>{t}</span>
              {/each}
            </span>
            {#if m.note}<div class="mapping-note">{m.note}</div>{/if}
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
          <li>
            <span class="sev sev-{p.severity}">{p.severity}</span>
            <Xref type="pitfall" id={p.id} label={p.title} />
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if usedInWalkthroughs.length}
    <section>
      <h2 class="eyebrow">Used in walkthrough steps</h2>
      <ul class="walkthroughs">
        {#each usedInWalkthroughs as w (w.walkthroughId + '/' + w.stepId)}
          <li>
            <span class="tpl-badge" data-tpl={w.walkthrough.template}>{w.walkthrough.template}</span>
            <strong>{w.walkthrough.title}</strong>
            <span class="dim">·</span>
            {w.step.title}
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if vi.userManualSection}
    <footer class="source">
      <span class="eyebrow">Source</span>
      <span>{vi.userManualSection}</span>
    </footer>
  {/if}
</article>

<style>
  article { max-width: 880px; }
  .vi-header { margin-bottom: 24px; }
  .vi-title-row { display: flex; align-items: center; gap: 16px; margin: 6px 0 8px; }
  h1 { font-size: 26px; font-weight: 700; letter-spacing: -0.4px; }
  .alt-names { color: var(--text-muted); font-size: 12px; margin-bottom: 8px; }
  .alt-names code { background: rgba(255,255,255,0.04); }
  .meta { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 6px; }
  .palette kbd { font-size: 10px; }

  section { margin-bottom: 28px; }
  .prose p { font-size: 14px; line-height: 1.65; max-width: 70ch; }

  .cautions, .tips { display: flex; flex-direction: column; gap: 6px; }
  .caution, .tip { display: flex; gap: 10px; align-items: flex-start; font-size: 13px; padding: 10px 14px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); background: var(--bg-card); }

  .eyebrow { display: block; margin-bottom: 10px; }

  .modes { list-style: none; padding: 0; display: grid; gap: 10px; }
  .modes li { padding: 12px 14px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background: var(--bg-card); }
  .modes li strong { font-size: 13px; margin-right: 8px; }
  .modes li p { margin-top: 4px; color: var(--text-secondary); font-size: 12px; }

  table.terminals { width: 100%; border-collapse: collapse; font-size: 13px; }
  table.terminals th, table.terminals td { text-align: left; padding: 8px 12px; border-bottom: 1px solid var(--border-subtle); vertical-align: top; }
  table.terminals th { font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; color: var(--text-muted); }
  table.terminals td.surfaces { display: flex; flex-wrap: wrap; gap: 4px; padding-top: 10px; }
  .impact { margin-top: 6px; font-size: 12px; padding: 6px 10px; border-left: 2px solid var(--lv-yellow); background: rgba(245, 212, 0, 0.06); border-radius: 0 4px 4px 0; }
  .impact strong { color: var(--lv-yellow); }

  ul.mappings, ul.pitfalls, ul.walkthroughs { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
  ul.mappings li { padding: 10px 14px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background: var(--bg-card); display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 12px; }
  ul.mappings li code { font-size: 11px; }
  ul.mappings li .arrow { color: var(--text-muted); }
  ul.mappings li .dim { color: var(--text-muted); }
  ul.mappings li .mapping-note { flex-basis: 100%; margin-top: 4px; color: var(--text-secondary); font-size: 12px; line-height: 1.5; }
  ul.mappings li .tpl-list { display: inline-flex; gap: 4px; }

  ul.pitfalls li { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background: var(--bg-card); }

  ul.walkthroughs li { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background: var(--bg-card); font-size: 13px; }
  ul.walkthroughs li .dim { color: var(--text-muted); }

  footer.source { margin-top: 32px; padding-top: 16px; border-top: 1px solid var(--border-subtle); font-size: 12px; color: var(--text-muted); display: flex; gap: 12px; align-items: baseline; }
</style>
