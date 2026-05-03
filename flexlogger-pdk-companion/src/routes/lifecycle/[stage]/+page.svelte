<script>
  import Xref from '$lib/components/Xref.svelte';

  let { data } = $props();
  const { stage, visForStage, pitfallsForStage, stepsForStage, mappingsForStage } = data;

  const cadenceLabel = { once: 'runs once', repeat: 'runs every config change', loop: 'continuous loop' }[stage.cadence];
</script>

<svelte:head>
  <title>{stage.label} — FlexLogger PDK Companion</title>
</svelte:head>

<article>
  <header>
    <span class="eyebrow">Lifecycle stage · {stage.order} of 5</span>
    <h1>{stage.label}</h1>
    <div class="meta">
      <code>{stage.vi}</code>
      <span class="cadence">{cadenceLabel}</span>
      {#if stage.loopsBackTo}<span class="loop-note">↻ loops back to <Xref type="lifecycle-stage" id={stage.loopsBackTo} /></span>{/if}
      {#if stage.exitsForwardTo}<span class="loop-note">→ exits to <Xref type="lifecycle-stage" id={stage.exitsForwardTo} /></span>{/if}
    </div>
  </header>

  <section class="prose">
    <p>{stage.summary}</p>
  </section>

  {#if stage.tips?.length}
    <section class="tips">
      {#each stage.tips as t, i (i)}
        <div class="tip"><span class="sev sev-{t.severity === 'danger' ? 'critical' : t.severity}">{t.severity}</span> {t.text}</div>
      {/each}
    </section>
  {/if}

  {#if visForStage.length}
    <section>
      <h2 class="eyebrow">VIs called in this stage</h2>
      <ul class="vi-list">
        {#each visForStage as v (v.id)}
          <li>
            <Xref type="vi" id={v.id} label={v.canonicalName} />
            <span class="dim">·</span>
            <span class="cat">{v.category.replace('-', ' ')}</span>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if pitfallsForStage.length}
    <section>
      <h2 class="eyebrow">Pitfalls that bite here</h2>
      <ul class="pitfalls">
        {#each pitfallsForStage as p (p.id)}
          <li><span class="sev sev-{p.severity}">{p.severity}</span> <Xref type="pitfall" id={p.id} label={p.title} /></li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if stepsForStage.length}
    <section>
      <h2 class="eyebrow">Walkthrough steps in this stage</h2>
      <ul class="steps">
        {#each stepsForStage as s (s.walkthroughId + '/' + s.stepId)}
          <li>
            <span class="tpl-badge" data-tpl={s.walkthrough.template}>{s.walkthrough.template}</span>
            <strong>{s.walkthrough.title}</strong>
            <span class="dim">·</span>
            {s.step.title}
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if mappingsForStage.length}
    <section>
      <h2 class="eyebrow">Terminal &harr; UI mappings active in this stage</h2>
      <ul class="mappings">
        {#each mappingsForStage as m, i (i)}
          <li>
            <Xref type="vi" id={m.viId} />
            <span class="dim">·</span>
            <code>{m.terminalId}</code>
            <span class="dim">→</span>
            <Xref type="ui-surface" id={m.uiSurfaceId} label={m.surface?.label} />
            {#each m.templates as t (t)}<span class="tpl-badge" data-tpl={t}>{t}</span>{/each}
          </li>
        {/each}
      </ul>
    </section>
  {/if}
</article>

<style>
  article { max-width: 880px; }
  header { margin-bottom: 18px; }
  h1 { font-size: 26px; font-weight: 700; margin: 6px 0 8px; letter-spacing: -0.4px; }
  .meta { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; font-size: 12px; }
  .meta .cadence { color: var(--ni-green-light); font-family: var(--mono); font-size: 11px; }
  .meta .loop-note { color: var(--text-muted); display: inline-flex; gap: 4px; align-items: center; }

  section { margin-bottom: 24px; }
  .prose p { font-size: 14px; line-height: 1.7; max-width: 70ch; }

  .tips { display: flex; flex-direction: column; gap: 6px; }
  .tip { display: flex; gap: 10px; align-items: flex-start; font-size: 13px; padding: 10px 14px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); background: var(--bg-card); }

  ul.vi-list, ul.pitfalls, ul.steps, ul.mappings { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 6px; }
  ul.vi-list li, ul.pitfalls li, ul.steps li, ul.mappings li { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 8px 12px; border: 1px solid var(--border-subtle); border-radius: var(--radius-sm); background: var(--bg-card); font-size: 12px; }
  .dim { color: var(--text-muted); }
  .cat { color: var(--text-muted); font-size: 11px; }
</style>
