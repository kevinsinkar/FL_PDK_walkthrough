<script>
  import Xref from '$lib/components/Xref.svelte';

  let { data } = $props();
  const { pitfall, related } = data;
</script>

<svelte:head>
  <title>{pitfall.title} — FlexLogger PDK Companion</title>
</svelte:head>

<article>
  <header>
    <span class="sev sev-{pitfall.severity}">{pitfall.severity}</span>
    <h1>{pitfall.title}</h1>
    <div class="meta">
      <span class="eyebrow">Templates</span>
      {#each pitfall.templates as t (t)}<span class="tpl-badge" data-tpl={t}>{t}</span>{/each}
      <span class="sep">·</span>
      <span class="eyebrow">Stages</span>
      {#each pitfall.lifecycleStages as s (s)}<Xref type="lifecycle-stage" id={s} />{/each}
    </div>
  </header>

  <section class="prose">
    <h2 class="eyebrow">What goes wrong</h2>
    <p>{pitfall.body}</p>
  </section>

  {#if pitfall.fix}
    <section class="prose fix-block">
      <h2 class="eyebrow">Fix</h2>
      <p>{pitfall.fix}</p>
    </section>
  {/if}

  {#if related.length}
    <section>
      <h2 class="eyebrow">Related</h2>
      <ul class="related">
        {#each related as r (r.type + ':' + r.id)}
          <li><Xref type={r.type} id={r.id} label={r.label} /></li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if pitfall.source}
    <footer class="source">
      <span class="eyebrow">Source</span>
      {#if pitfall.source.userManualPage}
        <span>User Manual, p.{pitfall.source.userManualPage}</span>
      {:else if pitfall.source.originatedIn}
        <span>{pitfall.source.originatedIn}</span>
      {/if}
    </footer>
  {/if}
</article>

<style>
  article { max-width: 760px; }
  header { margin-bottom: 24px; }
  h1 { font-size: 24px; font-weight: 700; margin: 8px 0 12px; letter-spacing: -0.4px; max-width: 60ch; }
  .meta { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; font-size: 12px; }
  .meta .sep { color: var(--text-muted); margin: 0 4px; }

  section { margin-bottom: 24px; }
  .prose p { font-size: 14px; line-height: 1.7; max-width: 70ch; }
  .fix-block { padding: 16px 18px; background: rgba(0, 173, 124, 0.05); border: 1px solid rgba(0, 173, 124, 0.2); border-radius: var(--radius-sm); }
  .fix-block .eyebrow { color: var(--ni-green-light); }

  ul.related { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }

  footer.source { margin-top: 32px; padding-top: 16px; border-top: 1px solid var(--border-subtle); font-size: 12px; color: var(--text-muted); display: flex; gap: 12px; align-items: baseline; }
</style>
