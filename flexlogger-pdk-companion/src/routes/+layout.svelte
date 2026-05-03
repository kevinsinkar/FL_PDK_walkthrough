<script>
  import '../app.css';
  import WorkspaceHeader from '$lib/components/WorkspaceHeader.svelte';

  let { children } = $props();
</script>

<a href="#main-content" class="skip-link">Skip to main content</a>

<div class="app-shell">
  <WorkspaceHeader />
  <main id="main-content" class="app-main">
    {@render children()}
  </main>
</div>
