import { browser } from '$app/environment';

const STORAGE_KEY = 'flexlogger-pdk-companion:workspace:v1';

const DEFAULTS = {
  template: null, // null | 'producer' | 'calculation' | 'consumer' | 'command'
  resamplingMode: null, // null | 'minimum' | 'maximum' | 'custom-rate' | 'original-rate'
  inputChannels: null, // null | integer
  outputChannels: null // null | integer
};

function load() {
  if (!browser) return { ...DEFAULTS };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULTS, ...parsed };
  } catch {
    return { ...DEFAULTS };
  }
}

function persist(value) {
  if (!browser) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    /* quota exceeded or storage disabled — silently no-op, the store still works in-memory */
  }
}

/**
 * Workspace context — Svelte 5 runes class. Imported as a singleton everywhere.
 *
 *   import { workspace } from '$lib/stores/workspace.svelte.js';
 *   <button onclick={() => workspace.set('template', 'producer')}>...</button>
 *
 * `appliesTo({ templates, resamplingModes })` returns true when the supplied
 * filter matches the current workspace — used to hide pitfalls, walkthroughs,
 * and mappings that are irrelevant to the developer's chosen template.
 */
class WorkspaceStore {
  #state = $state(load());

  get template()        { return this.#state.template; }
  get resamplingMode()  { return this.#state.resamplingMode; }
  get inputChannels()   { return this.#state.inputChannels; }
  get outputChannels()  { return this.#state.outputChannels; }
  get snapshot()        { return { ...this.#state }; }

  get isConfigured() {
    return this.#state.template !== null;
  }

  set(key, value) {
    if (!(key in DEFAULTS)) return;
    this.#state[key] = value;
    persist(this.#state);
  }

  reset() {
    this.#state = { ...DEFAULTS };
    persist(this.#state);
  }

  /**
   * Return true when an entity tagged with the given filter is relevant to
   * the current workspace. Untagged entities are always relevant.
   *
   * @param {{
   *   templates?: string[] | undefined,
   *   resamplingModes?: string[] | undefined
   * }} filter
   */
  appliesTo(filter = {}) {
    if (!this.isConfigured) return true;
    if (filter.templates?.length && !filter.templates.includes(this.#state.template)) return false;
    if (
      filter.resamplingModes?.length
      && this.#state.resamplingMode !== null
      && !filter.resamplingModes.includes(this.#state.resamplingMode)
    ) return false;
    return true;
  }
}

export const workspace = new WorkspaceStore();

export const TEMPLATES = ['producer', 'calculation', 'consumer', 'command'];
export const RESAMPLING_MODES = ['minimum', 'maximum', 'custom-rate', 'original-rate'];

export const TEMPLATE_LABELS = {
  producer: 'Producer',
  calculation: 'Calculation',
  consumer: 'Consumer',
  command: 'Command'
};

export const RESAMPLING_LABELS = {
  minimum: 'Minimum',
  maximum: 'Maximum',
  'custom-rate': 'Custom Rate',
  'original-rate': 'Original Rate'
};
