<script>
  import { base } from '$app/paths';

  let { type, id, label = null } = $props();

  const HREFS = {
    vi: (i) => `${base}/vi/${i}`,
    'ui-surface': (i) => `${base}/ui/${i}`,
    pitfall: (i) => `${base}/pitfall/${i}`,
    walkthrough: (i) => `${base}/walkthrough/${i}`,
    'walkthrough-step': (i) => {
      const [wid, sid] = i.split('/');
      return `${base}/walkthrough/${wid}#${sid}`;
    },
    'lifecycle-stage': (i) => `${base}/lifecycle/${i}`
  };

  const TYPE_LABEL = {
    vi: 'VI',
    'ui-surface': 'UI',
    pitfall: 'pitfall',
    walkthrough: 'walkthrough',
    'walkthrough-step': 'step',
    'lifecycle-stage': 'stage'
  };

  let href = $derived(HREFS[type]?.(id) ?? '#');
  let display = $derived(label ?? id);
</script>

<a class="xref" {href} title="{TYPE_LABEL[type]} — {id}">
  <span class="xref-type">{TYPE_LABEL[type]}</span>
  <span class="xref-id">{display}</span>
</a>

<style>
  .xref { gap: 6px; }
  .xref-type {
    font-family: var(--mono);
    font-size: 9px;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    color: var(--text-muted);
    padding: 1px 6px;
    background: rgba(0, 0, 0, 0.3);
    border-radius: 100px;
  }
  .xref-id { font-size: 11px; }
</style>
