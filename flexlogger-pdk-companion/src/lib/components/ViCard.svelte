<script>
  import { base } from '$app/paths';
  import ViIcon from './ViIcon.svelte';

  let { vi } = $props();

  // Compact, palette-aware label: drop the redundant " VI" suffix the
  // canonical names carry — the icon already conveys "VI" visually.
  let displayName = $derived(vi.canonicalName.replace(/\s+VI$/, '').trim());

  // Lifecycle scope shown as small mono badges (init / cfg / proc / etc.)
  // so the dev knows where this VI belongs in the lifecycle at a glance.
  const STAGE_SHORT = {
    initialize: 'Init',
    'configure-session': 'Cfg',
    process: 'Proc',
    cleanup: 'Cln',
    finalize: 'Fin'
  };
</script>

<a class="vi-card" href="{base}/vi/{vi.id}" title={vi.canonicalName}>
  <div class="vi-card-icon">
    <ViIcon {vi} size="lg" />
  </div>
  <div class="vi-card-body">
    <strong class="vi-card-name">{displayName}</strong>
    <div class="vi-card-stages">
      {#each vi.lifecycleScope ?? [] as s (s)}
        <span class="vi-card-stage">{STAGE_SHORT[s] ?? s}</span>
      {/each}
    </div>
  </div>
</a>

<style>
  .vi-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    transition: all var(--transition);
    border-bottom-color: transparent !important;
    color: var(--text-primary);
  }
  .vi-card:hover {
    border-color: var(--ni-green);
    background: var(--bg-card-hover);
    transform: translateY(-1px);
  }

  .vi-card-icon {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .vi-card-body {
    min-width: 0;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .vi-card-name {
    font-size: 12.5px;
    font-weight: 600;
    line-height: 1.3;
    color: var(--text-primary);
    word-break: break-word;
  }

  .vi-card-stages {
    display: flex;
    gap: 3px;
    flex-wrap: wrap;
  }
  .vi-card-stage {
    font-family: var(--mono);
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.4px;
    padding: 1px 6px;
    border-radius: 100px;
    background: rgba(0, 173, 124, 0.1);
    color: var(--ni-green-light);
  }
</style>
