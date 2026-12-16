<script>
  /** 기본 모달 셸. open, title, width; 기본 slot = 본문, footer slot = 하단 버튼. Esc·바깥 클릭 → on:close */
  import { createEventDispatcher } from 'svelte';
  import { X } from '@lucide/svelte';
  export let open = false;
  export let title = '';
  export let width = '440px';
  const dispatch = createEventDispatcher();
  const close = () => dispatch('close');
</script>

<svelte:window on:keydown={(e) => open && e.key === 'Escape' && close()} />

{#if open}
  <div class="dlg-bd" on:click|self={close} role="presentation">
    <div class="card dlg" style:width role="dialog" aria-modal="true" aria-label={title} tabindex="-1">
      <div class="dlg-head">
        <span>{title}</span>
        <button type="button" class="icon-btn" on:click={close} aria-label="닫기"><X size={16} /></button>
      </div>
      <div class="dlg-body"><slot /></div>
      {#if $$slots.footer}<div class="dlg-foot"><slot name="footer" /></div>{/if}
    </div>
  </div>
{/if}

<style>
  .dlg-bd { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 24px; background: rgba(9,9,11,.4); animation: dlg-fade .15s ease-out; }
  .dlg { max-width: 100%; max-height: calc(100vh - 48px); display: flex; flex-direction: column; border-color: var(--border-strong); box-shadow: var(--shadow-pop); overflow: hidden; outline: 0; animation: dlg-in .3s var(--ux-spring); }
  .dlg-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 48px; padding: 0 12px 0 20px; border-bottom: 1px solid var(--border); font-size: 15px; font-weight: 600; flex-shrink: 0; }
  .dlg-body { flex: 1; overflow: auto; padding: 16px 20px; }
  .dlg-foot { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--border); background: var(--bg-sub); }
  @keyframes dlg-fade { from { opacity: 0; } }
  @keyframes dlg-in { from { opacity: 0; transform: translateY(8px) scale(.97); } }
</style>
