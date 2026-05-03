<script>
  let { data } = $props();
  const { counts, samples } = data;
</script>

<svelte:head>
  <title>FlexLogger PDK Companion (v0.1)</title>
</svelte:head>

<main>
  <header>
    <span class="badge">v0.1 — data layer proof</span>
    <h1>FlexLogger PDK Companion</h1>
    <p class="lede">
      Speed-to-answer reference for an active plug-in developer. The full UI is
      not built yet — this page exists to verify the SvelteKit static build
      pipeline and that the JSON data layer loads from <code>$lib/data</code>.
    </p>
  </header>

  <section class="counts">
    <h2>Data layer record counts</h2>
    <ul>
      <li><strong>{counts.vis}</strong> VI{counts.vis === 1 ? '' : 's'}</li>
      <li><strong>{counts.surfaces}</strong> UI surface{counts.surfaces === 1 ? '' : 's'}</li>
      <li><strong>{counts.mappings}</strong> mapping{counts.mappings === 1 ? '' : 's'} (terminal &harr; UI)</li>
      <li><strong>{counts.pitfalls}</strong> pitfall{counts.pitfalls === 1 ? '' : 's'}</li>
      <li><strong>{counts.walkthroughs}</strong> walkthrough{counts.walkthroughs === 1 ? '' : 's'}</li>
      <li><strong>{counts.lifecycleStages}</strong> lifecycle stage{counts.lifecycleStages === 1 ? '' : 's'}</li>
    </ul>
  </section>

  <section class="chain">
    <h2>Cross-reference chain (proof of pivot navigation)</h2>
    <ol>
      <li>
        VI <code>{samples.vi.id}</code> — {samples.vi.canonicalName}
        ({samples.vi.terminals.length} terminals, {samples.vi.modes?.length ?? 0} modes)
      </li>
      <li>
        Mapping: <code>{samples.mapping.viId}:{samples.mapping.terminalId}</code> &rarr;
        <code>{samples.mapping.uiSurfaceId}:{samples.mapping.uiHotspotId ?? '(surface root)'}</code>
        in <code>{samples.mapping.lifecycleStage}</code>
        for <code>[{samples.mapping.templates.join(', ')}]</code>
      </li>
      <li>
        UI surface <code>{samples.surface.id}</code> — {samples.surface.label}
        ({samples.surface.hotspotRegions?.length ?? 0} hotspots)
      </li>
      <li>
        Pitfall <code>{samples.pitfall.id}</code> ({samples.pitfall.severity}) — {samples.pitfall.title}
      </li>
      <li>
        Walkthrough <code>{samples.walkthrough.id}</code> — {samples.walkthrough.title}
        ({samples.walkthrough.steps.length} step{samples.walkthrough.steps.length === 1 ? '' : 's'})
      </li>
      <li>
        Lifecycle stage <code>{samples.lifecycleStage.id}</code> — {samples.lifecycleStage.label}
        (cadence: <code>{samples.lifecycleStage.cadence}</code>)
      </li>
    </ol>
  </section>
</main>

<style>
  /* These styles are temporary. The real visual language (NI/Emerson palette,
     DM Sans/Mono) lands once the workspace header + search palette go in. */
  :global(html, body) { margin: 0; padding: 0; background: #0E1328; color: #ECECED; font-family: system-ui, -apple-system, sans-serif; }
  main { max-width: 760px; margin: 0 auto; padding: 48px 24px; line-height: 1.55; }
  header { margin-bottom: 32px; }
  .badge { display: inline-block; font-family: ui-monospace, monospace; font-size: 11px; letter-spacing: 0.6px; text-transform: uppercase; padding: 3px 10px; border-radius: 100px; background: rgba(0, 173, 124, 0.14); color: #7CCF8B; border: 1px solid rgba(0, 173, 124, 0.3); margin-bottom: 12px; }
  h1 { font-size: 28px; font-weight: 700; margin: 0 0 8px; letter-spacing: -0.4px; }
  .lede { color: #9FB5A4; font-size: 14px; max-width: 60ch; }
  h2 { font-size: 14px; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; color: #9FB5A4; margin: 32px 0 12px; }
  ul, ol { margin: 0; padding-left: 22px; }
  li { margin-bottom: 6px; font-size: 14px; }
  code { font-family: ui-monospace, monospace; font-size: 12px; background: rgba(255, 255, 255, 0.06); padding: 1px 6px; border-radius: 4px; }
  strong { color: #7CCF8B; }
</style>
