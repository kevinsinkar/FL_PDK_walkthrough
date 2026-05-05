<script>
  import { base } from '$app/paths';
  import { getVi } from '$lib/data/index.js';

  // Accept either a full VI record (`vi`) or a slug (`viId`). Either resolves
  // to the same record via the data helper. Size presets match LabVIEW palette
  // sizing conventions: sm = chip-prefix, md = list row, lg = page header.
  let {
    vi: viProp = null,
    viId = null,
    size = 'md',
    title = null
  } = $props();

  let vi = $derived(viProp ?? (viId ? getVi(viId) : null));
  let iconAsset = $derived(vi?.iconAsset ?? null);
  let displayTitle = $derived(title ?? vi?.canonicalName ?? viId ?? 'VI');
</script>

{#if iconAsset}
  <img
    class="vi-icon size-{size}"
    src="{base}/{iconAsset}"
    alt={displayTitle}
    title={displayTitle}
    loading="lazy"
  />
{:else}
  <span class="vi-icon size-{size} placeholder" title={displayTitle} aria-label={displayTitle}>VI</span>
{/if}

<style>
  /* The icons themselves come from the LabVIEW palette — typically dark
     line-art on a light yellow / beige background. We tile them on a soft
     off-white plaque so they read like palette icons against the dark UI. */
  .vi-icon {
    display: inline-block;
    background: #F5F2E8;
    border: 1px solid rgba(0, 0, 0, 0.18);
    border-radius: 4px;
    padding: 2px;
    object-fit: contain;
    flex-shrink: 0;
    image-rendering: -webkit-optimize-contrast;
  }
  .vi-icon.size-sm { width: 24px; height: 24px; padding: 1px; }
  .vi-icon.size-md { width: 40px; height: 40px; }
  .vi-icon.size-lg { width: 64px; height: 64px; padding: 3px; }

  .vi-icon.placeholder {
    background: var(--bg-elevated);
    border-color: var(--border-subtle);
    color: var(--text-muted);
    font-family: var(--mono);
    font-size: 11px;
    font-weight: 700;
    text-align: center;
    align-items: center;
    justify-content: center;
    display: inline-flex;
  }
</style>
