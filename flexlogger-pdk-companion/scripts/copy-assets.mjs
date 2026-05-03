// Copies referenced asset directories from the repo's `assets/` into
// `flexlogger-pdk-companion/static/assets/` so the static-adapter build
// includes them. Re-runnable; idempotent.
//
// Source-of-truth lives one level up from the SvelteKit project root, in the
// repo's existing assets/ tree (per ASSETS-INVENTORY.md). We don't move or
// duplicate the originals — this script just stages a copy at build time.

import { cp, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const repoAssets = resolve(here, '../../assets');
const staticAssets = resolve(here, '../static/assets');

// Subdirectories that the data layer or BD viewer reference. Keep this list
// narrow — the repo's assets/ also contains .pdf / .docx / .py files we don't
// want to ship to the static site.
const SUBDIRS = ['fl-ui', 'fl-user-manual', 'vis', 'bd-full'];

if (!existsSync(repoAssets)) {
  console.error(`copy-assets: source missing: ${repoAssets}`);
  process.exit(1);
}

await rm(staticAssets, { recursive: true, force: true });
await mkdir(staticAssets, { recursive: true });

for (const sub of SUBDIRS) {
  const src = resolve(repoAssets, sub);
  if (!existsSync(src)) {
    console.warn(`copy-assets: skipping missing ${sub}`);
    continue;
  }
  const dest = resolve(staticAssets, sub);
  await cp(src, dest, { recursive: true });
  console.log(`copy-assets: ${sub}/ -> static/assets/${sub}/`);
}

console.log('copy-assets: done');
