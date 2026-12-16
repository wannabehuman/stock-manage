<!-- Lucian UX/UI Prompt #436 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#436 -->
<script>
  /**
   * 삭제 확인 모달. open(bind), title, desc, confirmText.
   * onConfirm: async 함수 — 휴지통 애니메이션과 함께 실행되고, 둘 다 끝나면 창이 닫힌다.
   */
  import { tick } from 'svelte';
  export let open = false;
  export let title = '삭제할까요?';
  export let desc = '되돌릴 수 없어요.';
  export let confirmText = '삭제';
  export let onConfirm = async () => {};

  const uid = 'u436' + Math.random().toString(36).slice(2, 7);
  let d, no;
  let pre = false, del = false, gone = false, busy = false;
  let shown = false;
  const rm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  $: if (open && !shown) enter();
  $: if (!open) shown = false;

  async function enter() {
    shown = true; busy = false; del = false; gone = false; pre = true;
    await tick();
    void d?.offsetWidth;
    pre = false;
    no?.focus({ preventScroll: true });
  }

  async function close() {
    gone = true;
    await wait(rm() ? 0 : 320);
    open = false;
  }

  function cancel() {
    if (busy) return;
    busy = true;
    close();
  }

  async function confirm() {
    if (busy) return;
    busy = true;
    del = true;
    await Promise.all([Promise.resolve(onConfirm()).catch(() => {}), wait(rm() ? 200 : 1350)]);
    close();
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); return; }
    if (e.key === 'Tab') {
      const ok = d.querySelector('.u436-ok');
      if (e.shiftKey && document.activeElement === no) { e.preventDefault(); ok.focus({ preventScroll: true }); }
      else if (!e.shiftKey && document.activeElement === ok) { e.preventDefault(); no.focus({ preventScroll: true }); }
    }
  }
</script>

{#if open}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="ux u436" class:is-pre={pre} class:is-del={del} class:is-gone={gone} on:click|self={cancel} on:keydown={onKey}>
    <div class="u436-d" bind:this={d} role="alertdialog" aria-modal="true" tabindex="-1" aria-labelledby="{uid}t" aria-describedby="{uid}p">
      <div class="u436-ic" aria-hidden="true">
        <svg viewBox="0 0 32 32">
          <defs><clipPath id="{uid}c"><rect x="-10" y="-30" width="52" height="40.5" /></clipPath></defs>
          <g clip-path="url(#{uid}c)"><g class="doc"><path d="M12.5 -1.5h5l3 3v8h-8z" /><path d="M14.5 3.5h3.5M14.5 6h3.5" stroke-width="1.2" /></g></g>
          <g class="lid"><path d="M5.5 9.5h21" /><path d="M12.5 9V7a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 19.5 7v2" /></g>
          <g class="bd"><path d="M8 10.5l1.3 14.6a2.4 2.4 0 0 0 2.4 2.2h8.6a2.4 2.4 0 0 0 2.4-2.2L24 10.5" /><path d="M13.5 15v7.5M18.5 15v7.5" /></g>
        </svg>
      </div>
      <h3 id="{uid}t">{title}</h3>
      <p id="{uid}p">{desc}</p>
      <div class="u436-bs">
        <button type="button" class="u436-no" bind:this={no} aria-disabled={busy ? 'true' : undefined} on:click={cancel}>취소</button>
        <button type="button" class="u436-ok" aria-disabled={busy ? 'true' : undefined} on:click={confirm}>{confirmText}</button>
      </div>
    </div>
  </div>
{/if}

<style>
  /* 모션 값은 원본 그대로, 반경·굵기·색은 CHAE-KEY 토큰으로 */
  .u436 { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; background: rgba(9,9,11,.4); transition: opacity .26s var(--ux-ease); }
  .u436.is-gone { opacity: 0; }
  .u436-d { width: 320px; max-width: calc(100vw - 32px); padding: 20px; border-radius: 8px; background: var(--bg); box-shadow: 0 0 0 1px var(--border-strong), var(--shadow-pop); outline: none; transition: transform .55s cubic-bezier(.3,1.45,.5,1), opacity .3s var(--ux-ease); }
  .u436.is-gone .u436-d { transform: translateY(10px) scale(.92); opacity: 0; transition: transform .32s cubic-bezier(.5,0,.75,0), opacity .26s var(--ux-ease); }
  .u436.is-pre .u436-d { transform: translateY(14px) scale(.9); opacity: 0; transition: none; }
  .u436-ic { width: 48px; height: 48px; margin-bottom: 14px; border-radius: 8px; display: grid; place-items: center; background: var(--red-soft); color: var(--red); }
  .u436-ic svg { width: 30px; height: 30px; overflow: visible; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
  .u436-ic .lid { transform-box: view-box; transform-origin: 6px 9.5px; }
  .u436-ic .bd { transform-box: view-box; transform-origin: 16px 27px; }
  .u436-ic .doc { opacity: 0; }
  .u436-ic .doc path { fill: var(--bg); stroke: currentColor; stroke-width: 1.5; }
  .u436.is-del .u436-ic .lid { animation: u436-lid 1.25s cubic-bezier(.3,1.3,.5,1); }
  .u436.is-del .u436-ic .doc { animation: u436-doc 1.25s cubic-bezier(.5,0,.6,1); }
  .u436.is-del .u436-ic .bd { animation: u436-bd 1.25s ease-out; }
  .u436.is-del .u436-ic { animation: u436-tile 1.25s ease-out; }
  @keyframes u436-lid { 0% { transform: none } 22%, 58% { transform: rotate(-38deg) } 74% { transform: rotate(7deg) } 86%, 100% { transform: none } }
  @keyframes u436-doc { 0%, 14% { opacity: 0; transform: translateY(-14px) rotate(-8deg) } 26% { opacity: 1; transform: translateY(-12px) rotate(-4deg) } 52% { opacity: 1; transform: translateY(9px) rotate(0) } 60%, 100% { opacity: 1; transform: translateY(14px) } }
  @keyframes u436-bd { 0%, 72% { transform: none } 80% { transform: scale(1.07,.9) } 90% { transform: scale(.97,1.04) } 100% { transform: none } }
  @keyframes u436-tile { 0%, 74% { transform: none } 80% { transform: translateY(2px) } 90% { transform: translateY(-1px) } 100% { transform: none } }
  .u436-d h3 { margin: 0; font-size: 15px; font-weight: 600; letter-spacing: -.01em; }
  .u436-d p { margin: 6px 0 18px; font-size: 13px; line-height: 1.55; color: var(--text-2); }
  .u436-bs { display: flex; gap: 8px; }
  .u436-bs button { flex: 1; height: 34px; border: 0; border-radius: var(--radius); font-size: 13px; font-weight: 600; transform: scale(var(--k,1)); transition: transform .45s cubic-bezier(.34,1.7,.5,1), background-color .15s, opacity .2s; }
  .u436-bs button:active:not([aria-disabled="true"]) { --k: .94; transition: transform .1s var(--ux-ease); }
  .u436-no { background: var(--bg); box-shadow: inset 0 0 0 1px var(--border-strong); color: var(--text); }
  .u436-no:hover:not([aria-disabled="true"]) { background: var(--bg-hover); }
  .u436-ok { background: var(--red); color: #fff; }
  .u436-ok:hover:not([aria-disabled="true"]) { background: color-mix(in srgb, var(--red) 86%, #000); }
  .u436-bs button[aria-disabled="true"] { cursor: default; }
  .u436-no[aria-disabled="true"] { opacity: .45; }
  .u436 .u436-ok:focus-visible { outline-color: var(--red); outline-offset: 2px; }
  .u436 .u436-no:focus-visible { outline-offset: 2px; }
</style>
