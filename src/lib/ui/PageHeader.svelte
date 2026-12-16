<script>
  /** icon?: lucide 컴포넌트, title, crumbs?: string[] (상위 메뉴), desc?, 기본 slot = 오른쪽 액션 */
  import { ChevronRight } from '@lucide/svelte';
  export let icon = null;
  export let title = '';
  export let crumbs = [];
  export let desc = '';
</script>

<header class="ph">
  {#if icon}<div class="ic"><svelte:component this={icon} size={18} /></div>{/if}
  <div class="txt">
    {#if crumbs.length}
      <nav class="cr" aria-label="경로">
        {#each crumbs as c}<span>{c}</span><ChevronRight size={12} />{/each}
      </nav>
    {/if}
    <h1>{title}</h1>
    {#if desc}<p>{desc}</p>{/if}
  </div>
  <span class="spacer"></span>
  <div class="right"><slot /></div>
</header>

<style>
  .ph { display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 12px 24px; border-bottom: 1px solid var(--border); background: var(--bg); flex-shrink: 0; }
  .ic { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; flex-shrink: 0; border-radius: var(--radius); box-shadow: inset 0 0 0 1px var(--border); color: var(--text-2); }
  .cr { display: flex; align-items: center; gap: 2px; font-size: 11px; color: var(--text-3); line-height: 1.2; }
  .cr :global(svg) { opacity: .7; }
  h1 { margin: 0; font-size: 16px; font-weight: 600; letter-spacing: -0.01em; }
  p { margin: 2px 0 0; font-size: 12px; color: var(--text-2); }
  .right { display: flex; align-items: center; gap: 8px; }
</style>
