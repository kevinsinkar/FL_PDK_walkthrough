<script>
  import { base } from '$app/paths';
  import Xref from '$lib/components/Xref.svelte';
  import ViIcon from '$lib/components/ViIcon.svelte';

  let { data } = $props();
  const { walkthrough, steps } = data;
</script>

<svelte:head>
  <title>{walkthrough.title} — FlexLogger PDK Companion</title>
</svelte:head>

<article style="--accent: {walkthrough.accentColor};">
  <header>
    <span class="tpl-badge" data-tpl={walkthrough.template}>{walkthrough.template}</span>
    <h1>{walkthrough.title}</h1>
    {#if walkthrough.subtitle}<p class="subtitle">{walkthrough.subtitle}</p>{/if}
    {#if walkthrough.summary}<p class="summary">{walkthrough.summary}</p>{/if}
  </header>

  <nav class="step-nav" aria-label="Walkthrough steps">
    <ol>
      {#each steps as s, i (s.id)}
        <li><a href="#step-{s.id}"><span class="step-num">{i + 1}</span> {s.title}</a></li>
      {/each}
    </ol>
  </nav>

  {#each steps as s, i (s.id)}
    <section id="step-{s.id}" class="step">
      <header class="step-header">
        <span class="step-num-big">{i + 1}</span>
        <div>
          <h2>{s.title}</h2>
          <div class="step-meta">
            {#if s.lifecycleStageRecord}
              <Xref type="lifecycle-stage" id={s.lifecycleStageRecord.id} label={s.lifecycleStageRecord.label} />
            {/if}
            {#if s.primaryVi}
              <span class="dim">·</span>
              <Xref type="vi" id={s.primaryVi.id} label={s.primaryVi.canonicalName} />
            {/if}
          </div>
        </div>
      </header>

      {#if s.description}<p class="step-desc">{s.description}</p>{/if}

      {#if s.checks?.length}
        <ul class="checks">
          {#each s.checks as c (c.id)}
            <li><label><input type="checkbox" /> <span>{@html c.text.replaceAll('`', '<code>').split('<code>').map((p, idx) => idx % 2 === 1 ? p + '</code>' : p).join('')}</span></label></li>
          {/each}
        </ul>
      {/if}

      {#if s.pitfallRecords.length}
        <div class="callouts">
          {#each s.pitfallRecords as p (p.id)}
            <div class="callout sev-{p.severity}">
              <span class="sev sev-{p.severity}">{p.severity}</span>
              <Xref type="pitfall" id={p.id} label={p.title} />
            </div>
          {/each}
        </div>
      {/if}

      {#if s.viRecords.length}
        <div class="vi-strip">
          <span class="eyebrow">VIs used here:</span>
          {#each s.viRecords as v (v.id)}
            <a class="vi-strip-chip" href="{base}/vi/{v.id}" title={v.canonicalName}>
              <ViIcon {v} size="sm" />
              <span class="vi-strip-name">{v.canonicalName.replace(/\s+VI$/, '')}</span>
            </a>
          {/each}
        </div>
      {/if}
    </section>
  {/each}
</article>

<style>
  article { max-width: 880px; --accent: var(--ni-green); }
  header h1 { font-size: 28px; font-weight: 700; margin: 8px 0 6px; letter-spacing: -0.4px; }
  .subtitle { color: var(--text-secondary); font-size: 14px; margin-bottom: 12px; max-width: 70ch; }
  .summary { font-size: 13px; line-height: 1.7; max-width: 70ch; padding: 14px 16px; background: var(--bg-card); border: 1px solid var(--border-subtle); border-left: 3px solid var(--accent); border-radius: var(--radius-sm); }

  .step-nav { margin: 28px 0; padding: 16px 18px; background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); }
  .step-nav ol { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  .step-nav a { display: inline-flex; align-items: center; gap: 10px; font-size: 13px; color: var(--text-secondary); border: none !important; }
  .step-nav a:hover { color: var(--text-primary); }
  .step-num { font-family: var(--mono); font-size: 11px; width: 22px; height: 22px; border-radius: 50%; background: var(--bg-elevated); color: var(--text-muted); display: inline-flex; align-items: center; justify-content: center; font-weight: 700; }

  .step { margin-bottom: 36px; padding-top: 16px; border-top: 1px solid var(--border-subtle); scroll-margin-top: 16px; }
  .step-header { display: flex; gap: 16px; align-items: flex-start; margin-bottom: 12px; }
  .step-num-big { font-family: var(--mono); font-size: 14px; font-weight: 700; width: 32px; height: 32px; border-radius: 50%; background: var(--accent); color: #fff; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 0 0 4px var(--bg-dark); }
  .step h2 { font-size: 18px; font-weight: 700; }
  .step-meta { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 4px; font-size: 12px; }
  .step-desc { font-size: 13px; line-height: 1.7; max-width: 70ch; margin: 8px 0 14px; color: var(--text-secondary); }

  ul.checks { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  ul.checks li label { display: flex; gap: 10px; align-items: flex-start; padding: 8px 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background: var(--bg-card); font-size: 13px; cursor: pointer; }
  ul.checks li label input { margin-top: 4px; }
  ul.checks li label:hover { border-color: var(--text-secondary); }

  .callouts { margin-top: 12px; display: flex; flex-direction: column; gap: 6px; }
  .callout { display: flex; align-items: center; gap: 10px; padding: 8px 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background: var(--bg-card); font-size: 13px; }
  .callout.sev-critical { border-left: 3px solid var(--severity-critical); }
  .callout.sev-warning { border-left: 3px solid var(--severity-warning); }
  .callout.sev-info { border-left: 3px solid var(--severity-info); }

  .vi-strip { margin-top: 14px; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; padding: 10px 14px; background: rgba(0, 173, 124, 0.04); border: 1px dashed rgba(0, 173, 124, 0.2); border-radius: var(--radius-sm); }
  .vi-strip .eyebrow { margin-right: 4px; }
  .vi-strip-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 9px 3px 4px;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: 100px;
    font-size: 11px;
    color: var(--text-secondary);
    border-bottom: 1px solid var(--border-subtle) !important;
    transition: all var(--transition);
  }
  .vi-strip-chip:hover { border-color: var(--ni-green); color: var(--text-primary); }
  .vi-strip-name { font-family: var(--mono); }
  .dim { color: var(--text-muted); }
</style>
