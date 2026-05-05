<script>
  import { base } from '$app/paths';
  import {
    workspace,
    TEMPLATES,
    TEMPLATE_LABELS,
    RESAMPLING_MODES,
    RESAMPLING_LABELS
  } from '$lib/stores/workspace.svelte.js';

  function setTemplate(t) {
    workspace.set('template', workspace.template === t ? null : t);
  }

  function setResampling(m) {
    workspace.set('resamplingMode', workspace.resamplingMode === m ? null : m);
  }
</script>

<header class="ws-header">
  <a class="brand" href="{base}/">
    <span class="brand-mark" aria-hidden="true">FL</span>
    <span class="brand-text">
      <span class="brand-title">PDK Companion</span>
      <span class="brand-sub">FlexLogger plug-in dev reference</span>
    </span>
  </a>

  <div class="ws-controls">
    <div class="ws-group">
      <span class="ws-label">Template</span>
      <div class="seg" role="group" aria-label="Template selector">
        {#each TEMPLATES as t (t)}
          <button
            type="button"
            class="seg-btn"
            data-tpl={t}
            aria-pressed={workspace.template === t}
            onclick={() => setTemplate(t)}
          >{TEMPLATE_LABELS[t]}</button>
        {/each}
      </div>
    </div>

    {#if workspace.template === 'calculation'}
      <div class="ws-group">
        <span class="ws-label">Resampling</span>
        <div class="seg" role="group" aria-label="Resampling mode selector">
          {#each RESAMPLING_MODES as m (m)}
            <button
              type="button"
              class="seg-btn"
              aria-pressed={workspace.resamplingMode === m}
              onclick={() => setResampling(m)}
            >{RESAMPLING_LABELS[m]}</button>
          {/each}
        </div>
      </div>
    {/if}

    {#if workspace.isConfigured}
      <button type="button" class="reset" onclick={() => workspace.reset()} title="Clear workspace context">
        Reset
      </button>
    {/if}
  </div>

  <button type="button" class="search-trigger" title="Open search (placeholder — Cmd+K palette ships next)" disabled>
    <kbd>⌘K</kbd>
    <span>Search</span>
  </button>
</header>

<style>
  .ws-header {
    position: sticky;
    top: 0;
    z-index: 50;
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 24px;
    padding: 12px 32px;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border-subtle);
    backdrop-filter: saturate(180%) blur(8px);
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    color: var(--text-primary);
    border: none !important;
  }
  .brand:hover { color: var(--ni-green-light); }
  .brand-mark {
    width: 36px;
    height: 36px;
    border-radius: var(--radius-sm);
    background: linear-gradient(135deg, var(--ni-green-dark), var(--ni-green));
    color: #fff;
    font-family: var(--mono);
    font-size: 13px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    letter-spacing: 0.5px;
  }
  .brand-text { display: flex; flex-direction: column; line-height: 1.2; }
  .brand-title { font-size: 14px; font-weight: 700; }
  .brand-sub { font-size: 11px; color: var(--text-muted); }

  .ws-controls {
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
    justify-content: center;
  }

  .ws-group { display: flex; align-items: center; gap: 8px; }
  .ws-label {
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  .seg {
    display: inline-flex;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: 2px;
    gap: 1px;
  }
  .seg-btn {
    background: transparent;
    border: none;
    padding: 5px 12px;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-secondary);
    border-radius: var(--radius-xs);
    transition: all var(--transition);
  }
  .seg-btn:hover { color: var(--text-primary); background: rgba(255, 255, 255, 0.04); }
  .seg-btn[aria-pressed="true"] {
    background: var(--bg-elevated);
    color: var(--text-primary);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
  }
  .seg-btn[data-tpl="producer"][aria-pressed="true"]   { color: var(--ni-green-light); }
  .seg-btn[data-tpl="calculation"][aria-pressed="true"] { color: var(--calc-blue-light); }
  .seg-btn[data-tpl="consumer"][aria-pressed="true"]   { color: var(--lv-orange-light); }
  .seg-btn[data-tpl="command"][aria-pressed="true"]    { color: var(--cmd-purple-light); }

  .reset {
    background: transparent;
    border: 1px solid var(--border-subtle);
    color: var(--text-muted);
    font-size: 11px;
    font-weight: 600;
    padding: 5px 12px;
    border-radius: var(--radius-xs);
    transition: all var(--transition);
  }
  .reset:hover { border-color: var(--text-secondary); color: var(--text-primary); }

  .search-trigger {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: var(--bg-card);
    border: 1px solid var(--border-subtle);
    color: var(--text-muted);
    font-size: 12px;
    padding: 7px 14px;
    border-radius: var(--radius-sm);
    transition: all var(--transition);
  }
  .search-trigger:not(:disabled):hover { border-color: var(--ni-green); color: var(--text-primary); }
  .search-trigger:disabled { cursor: not-allowed; opacity: 0.6; }
  .search-trigger kbd {
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    color: var(--text-secondary);
    padding: 1px 6px;
    border-radius: 3px;
    font-size: 10px;
    font-family: var(--mono);
  }
</style>
