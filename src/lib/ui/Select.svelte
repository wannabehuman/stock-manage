<!-- Lucian UX/UI Prompt #031 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#031 -->
<script>
  import { onMount, tick, createEventDispatcher } from 'svelte';
  import { ChevronDown, Check } from '@lucide/svelte';

  export let id = '';
  export let value = '';
  export let options = []; // [{ value, label }]
  export let placeholder = '선택하세요';
  export let disabled = false;
  export let required = false;
  export let dataFilter = '';
  export let dataName = '';
  export let width = '100%';
  export let loading = false;
  export let invalid = false;
  export let onChange = () => {};
  export let onInput = () => {};

  const dispatch = createEventDispatcher();
  const uid = 'sel-' + Math.random().toString(36).slice(2, 7);
  const ROW = 32, PAD = 4, MAXH = 260;

  let root, btn, list, hidden, valEl;
  let open = false, act = 0, typed = '', tt = 0;
  let pos = '';

  $: idx = options.findIndex((o) => String(o.value) === String(value ?? ''));
  $: cur = idx >= 0 ? options[idx] : null;
  $: isEmpty = !cur || cur.value === '' || cur.value == null;
  $: shown = cur ? cur.label : placeholder;

  function place() {
    const r = btn.getBoundingClientRect();
    const h = Math.min(MAXH, Math.max(1, options.length + (loading ? 1 : 0)) * ROW + PAD * 2 + 2);
    const below = window.innerHeight - r.bottom - 8;
    const up = below < h && r.top - 8 > below;
    pos = `left:${r.left}px;min-width:${r.width}px;max-height:${MAXH}px;` +
      (up ? `bottom:${window.innerHeight - r.top + 4}px;transform-origin:50% 100%;` : `top:${r.bottom + 4}px;`);
  }

  async function show() {
    if (disabled) return;
    place();
    open = true;
    act = Math.max(0, idx);
    await tick();
    list.focus({ preventScroll: true });
    reveal();
  }

  function hide(refocus) {
    open = false;
    if (refocus) btn?.focus({ preventScroll: true });
  }

  function reveal() {
    list?.querySelectorAll('[role="option"]')[act]?.scrollIntoView({ block: 'nearest' });
  }

  function move(i) { act = i; reveal(); }

  async function choose(i) {
    const o = options[i];
    if (!o) return;
    hide(true);
    if (String(o.value) === String(value ?? '')) return;
    value = o.value;
    // 바뀐 값이 살짝 튀어 오르며 들어옵니다
    valEl?.animate?.([{ transform: 'translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.34,1.45,.64,1)' });
    await tick();
    const ev = { target: { value } };
    onInput(ev);
    onChange(ev);
    dispatch('change', { value });
    if (hidden) {
      hidden.value = value ?? '';
      hidden.dispatchEvent(new Event('input', { bubbles: true }));
      hidden.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function onBtnKey(e) {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(); }
  }

  function onListKey(e) {
    const n = options.length;
    if (e.key === 'ArrowDown') { e.preventDefault(); move(Math.min(n - 1, act + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(Math.max(0, act - 1)); }
    else if (e.key === 'Home') { e.preventDefault(); move(0); }
    else if (e.key === 'End') { e.preventDefault(); move(n - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(act); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); hide(true); }
    else if (e.key === 'Tab') hide(false);
    else if (e.key.length === 1) {
      // 글자를 치면 그 글자로 시작하는 항목으로 갑니다
      typed += e.key.toLowerCase();
      clearTimeout(tt); tt = setTimeout(() => (typed = ''), 600);
      const hit = options.findIndex((o) => String(o.label).toLowerCase().startsWith(typed));
      if (hit >= 0) move(hit);
    }
  }

  function onBlur() {
    setTimeout(() => { if (root && !root.contains(document.activeElement)) hide(false); }, 0);
  }

  onMount(() => {
    const down = (e) => { if (open && !root.contains(e.target)) hide(false); };
    const scroll = (e) => { if (open && !list?.contains(e.target)) hide(false); };
    const resize = () => open && hide(false);
    document.addEventListener('pointerdown', down);
    window.addEventListener('scroll', scroll, true);
    window.addEventListener('resize', resize);
    return () => {
      clearTimeout(tt);
      document.removeEventListener('pointerdown', down);
      window.removeEventListener('scroll', scroll, true);
      window.removeEventListener('resize', resize);
    };
  });
</script>

<div class="sel" class:is-open={open} bind:this={root} style:width>
  <input type="hidden" data-filter={dataFilter} data-name={dataName} value={value ?? ''} {required} bind:this={hidden} />
  <button bind:this={btn} {id} type="button" class="input sel-btn" class:bad={invalid} {disabled}
    aria-haspopup="listbox" aria-expanded={open} aria-controls={uid}
    on:click={() => (open ? hide(true) : show())} on:keydown={onBtnKey}>
    <span class="sel-v" class:ph={isEmpty} bind:this={valEl}>{shown}</span>
    <ChevronDown size={14} class="sel-car" aria-hidden="true" />
  </button>
  <ul bind:this={list} id={uid} class="sel-list" class:is-open={open} style={pos} role="listbox" tabindex="-1"
    aria-activedescendant={open && options[act] ? `${uid}-${act}` : undefined}
    on:keydown={onListKey} on:blur={onBlur}>
    {#if options.length}<li class="sel-hl" role="presentation" aria-hidden="true" style="--i:{act}"></li>{/if}
    {#each options as o, i}
      <!-- svelte-ignore a11y_click_events_have_key_events (keyboard handled on the listbox) -->
      <li id="{uid}-{i}" class="sel-o" class:ph={o.value === '' || o.value == null} role="option" aria-selected={i === idx}
        on:pointermove={() => act !== i && (act = i)} on:click={() => choose(i)}>
        <span class="sel-l">{o.label}</span>
        <Check size={14} class="sel-ck" aria-hidden="true" />
      </li>
    {/each}
    {#if loading}<li class="sel-o sel-load" role="presentation">로딩 중...</li>{/if}
  </ul>
</div>

<style>
  .sel { position: relative; min-width: 0; }
  .sel-btn { display: flex; align-items: center; gap: 6px; padding-right: 8px; font-family: inherit; text-align: left; cursor: pointer; }
  .sel-btn:disabled { cursor: not-allowed; }
  .sel.is-open .sel-btn { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent); }
  .sel-btn.bad { border-color: var(--red); }
  .sel-v { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ph { color: var(--text-3); }
  .sel-btn :global(.sel-car) { flex: none; color: var(--text-3); transition: transform .45s var(--ux-spring); }
  .sel.is-open .sel-btn :global(.sel-car) { transform: rotate(180deg); }

  .sel-list { position: fixed; z-index: 1000; margin: 0; padding: 4px; list-style: none; overflow-y: auto; overscroll-behavior: contain;
    background: var(--bg); border: 1px solid var(--border-strong); border-radius: 8px; box-shadow: var(--shadow-pop); transform-origin: 50% 0; outline: none;
    opacity: 0; transform: translateY(-6px) scaleY(.92); visibility: hidden; pointer-events: none;
    transition: opacity .2s var(--ux-ease), transform .4s var(--ux-spring), visibility 0s .4s; }
  .sel-list.is-open { opacity: 1; transform: none; visibility: visible; pointer-events: auto; transition: opacity .2s var(--ux-ease), transform .45s var(--ux-spring); }
  .sel-hl { position: absolute; left: 4px; right: 4px; top: 4px; height: 32px; border-radius: 5px; background: var(--bg-active); /* pointer hover moves this bar too */
    transform: translateY(calc(var(--i, 0) * 32px)); transition: transform .35s var(--ux-spring); pointer-events: none; }
  .sel-o { position: relative; display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 8px; border-radius: 5px; font-size: 13px; color: var(--text); white-space: nowrap; cursor: pointer; }
  .sel-o.ph { color: var(--text-3); }
  .sel-l { flex: 1; }
  .sel-o :global(.sel-ck) { flex: none; margin-left: 12px; color: var(--accent); opacity: 0; transform: scale(.4); transition: opacity .2s, transform .4s var(--ux-spring); }
  .sel-o[aria-selected="true"] :global(.sel-ck) { opacity: 1; transform: none; }
  .sel-load { color: var(--text-3); cursor: default; }
</style>
