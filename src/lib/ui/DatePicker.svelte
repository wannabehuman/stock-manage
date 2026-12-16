<!-- Lucian UX/UI Prompt #431 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#431 -->
<script>
  /**
   * 날짜/년월 선택. value(bind)는 'YYYY-MM-DD' 또는 mode="month"일 때 'YYYY-MM'.
   * 테이블 검색 로직이 DOM에서 [data-filter]를 읽으므로 숨은 input에 value를 싣는다.
   * 원본과 달리 지난 날짜도 고를 수 있고, min/max만 제한한다.
   */
  import { onMount, tick } from 'svelte';
  import { Calendar } from '@lucide/svelte';

  export let id = undefined;
  export let value = '';
  export let mode = 'date'; // 'date' | 'month'
  export let min = '';
  export let max = '';
  export let disabled = false;
  export let required = false;
  export let placeholder = '';
  export let dataFilter = undefined;
  export let dataName = undefined;
  export let width = '150px';
  export let onInput = () => {};
  export let onChange = () => {};

  const MON = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  const WDF = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

  let root, trigger, hidden, grid, selEl, pop;
  let open = false;
  let view = new Date(); // date: 그 달 1일, month: 그 해 1월 1일
  let sel = null; // 강조 중인 날(월)
  let live = '';

  const pad = (n) => String(n).padStart(2, '0');
  const isMonth = () => mode === 'month';
  const fmt = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + (isMonth() ? '' : '-' + pad(d.getDate()));
  function parse(s) {
    const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(s || '');
    return m ? new Date(+m[1], +m[2] - 1, m[3] ? +m[3] : 1) : null;
  }
  // month 모드는 일을 무시하고 비교한다
  const key = (d) => d.getFullYear() * 10000 + d.getMonth() * 100 + (isMonth() ? 0 : d.getDate());
  const rm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  $: minD = parse(min);
  $: maxD = parse(max);
  const ok = (d, lo, hi) => (!lo || key(d) >= key(lo)) && (!hi || key(d) <= key(hi));
  function clamp(d) {
    if (minD && key(d) < key(minD)) return new Date(minD);
    if (maxD && key(d) > key(maxD)) return new Date(maxD);
    return d;
  }

  // 칸 목록: date는 6주×7, month는 4×3
  $: cells = buildCells(view, mode, sel, minD, maxD);
  function buildCells(v, md, s, lo, hi) {
    const y = v.getFullYear(), out = [];
    if (md === 'month') {
      for (let m = 0; m < 12; m++) {
        const d = new Date(y, m, 1);
        out.push({ d, k: 'm' + m, label: MON[m], aria: y + '년 ' + MON[m], ok: ok(d, lo, hi), cur: y === today.getFullYear() && m === today.getMonth(), on: !!s && s.getFullYear() === y && s.getMonth() === m });
      }
      return out;
    }
    const m = v.getMonth(), off = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate();
    for (let i = 0; i < 42; i++) {
      const day = i - off + 1;
      if (day < 1 || day > n) { out.push(null); continue; }
      const d = new Date(y, m, day), cur = key(d) === key(today);
      out.push({ d, k: 'd' + day, label: day, aria: y + '년 ' + MON[m] + ' ' + day + '일 ' + WDF[d.getDay()] + (cur ? ', 오늘' : ''), ok: ok(d, lo, hi), cur, on: !!s && key(d) === key(s), sun: d.getDay() === 0 });
    }
    return out;
  }

  $: head = mode === 'month' ? view.getFullYear() + '년' : view.getFullYear() + '년 ' + MON[view.getMonth()];
  // 이전/다음으로 넘긴 곳에 고를 수 있는 칸이 하나도 없으면 막는다
  $: prevOff = !!minD && (mode === 'month' ? view.getFullYear() <= minD.getFullYear() : view.getFullYear() * 12 + view.getMonth() <= minD.getFullYear() * 12 + minD.getMonth());
  $: nextOff = !!maxD && (mode === 'month' ? view.getFullYear() >= maxD.getFullYear() : view.getFullYear() * 12 + view.getMonth() >= maxD.getFullYear() * 12 + maxD.getMonth());

  const viewOf = (d) => (isMonth() ? new Date(d.getFullYear(), 0, 1) : new Date(d.getFullYear(), d.getMonth(), 1));
  const inView = (d) => !!d && d.getFullYear() === view.getFullYear() && (isMonth() || d.getMonth() === view.getMonth());
  const cellKey = (d) => (isMonth() ? 'm' + d.getMonth() : 'd' + d.getDate());
  const btn = (d) => grid?.querySelector('[data-k="' + cellKey(d) + '"]');

  // 선택 동그라미는 한 장뿐이고, 고른 칸 자리로 스프링처럼 옮겨 갑니다
  function moveSel(jump) {
    if (!selEl) return;
    const b = inView(sel) ? btn(sel) : null;
    selEl.classList.toggle('is-jump', !!jump);
    if (b) { selEl.style.setProperty('--sx', b.offsetLeft + 'px'); selEl.style.setProperty('--sy', b.offsetTop + 'px'); }
    selEl.style.setProperty('--ss', b ? 1 : 0);
    if (jump) { void selEl.offsetWidth; selEl.classList.remove('is-jump'); }
  }

  async function slide(dir) {
    await tick();
    if (!grid) return;
    grid.classList.remove('is-l', 'is-r');
    if (dir && !rm()) { void grid.offsetWidth; grid.classList.add(dir > 0 ? 'is-l' : 'is-r'); }
    moveSel(true);
  }

  async function focusCell(d) {
    await tick();
    const b = d && inView(d) ? btn(d) : null;
    (b && !b.disabled ? b : grid?.querySelector('.u431-d:not(:disabled)'))?.focus({ preventScroll: true });
  }

  function shift(n) {
    view = isMonth() ? new Date(view.getFullYear() + n, 0, 1) : new Date(view.getFullYear(), view.getMonth() + n, 1);
    slide(n);
  }

  // 강조만 옮긴다(방향키). 확정은 commit에서
  async function mark(d, focus) {
    const prev = sel;
    sel = d;
    const dir = isMonth() ? d.getFullYear() - view.getFullYear() : (d.getFullYear() * 12 + d.getMonth()) - (view.getFullYear() * 12 + view.getMonth());
    if (dir) { view = viewOf(d); await slide(dir); }
    else { await tick(); moveSel(!inView(prev)); }
    if (!rm() && selEl) selEl.animate([{ filter: 'brightness(1.15)' }, { filter: 'none' }], { duration: 400 });
    live = cells.find((c) => c && c.on)?.aria || '';
    if (focus) focusCell(d);
  }

  function commit(d) {
    value = fmt(d);
    if (hidden) {
      hidden.value = value;
      hidden.dispatchEvent(new Event('input', { bubbles: true }));
      hidden.dispatchEvent(new Event('change', { bubbles: true }));
    }
    onInput({ target: { value } });
    onChange({ target: { value } });
  }

  let closeT;
  async function pick(d) {
    await mark(d, false);
    commit(d);
    // 동그라미가 자리 잡는 걸 잠깐 보여 주고 닫는다
    clearTimeout(closeT);
    closeT = setTimeout(() => close(true), rm() ? 0 : 220);
  }

  async function openPop() {
    if (disabled) return;
    clearTimeout(closeT);
    sel = parse(value);
    view = viewOf(sel || clamp(new Date(today)));
    open = true;
    await tick();
    moveSel(true);
    focusCell(sel || (inView(today) ? today : null));
  }

  function close(refocus) {
    clearTimeout(closeT);
    open = false;
    if (refocus) trigger?.focus({ preventScroll: true });
  }

  function onTriggerKey(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openPop(); }
    else if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(false); }
  }

  function onGridKey(e) {
    const b = e.target.closest('.u431-d');
    if (!b) return;
    const cur = sel && inView(sel) ? sel : cells.find((c) => c && c.k === b.dataset.k).d;
    let nd = null;
    if (isMonth()) {
      const mv = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4, PageDown: 12, PageUp: -12 }[e.key];
      if (mv) nd = new Date(cur.getFullYear(), cur.getMonth() + mv, 1);
    } else {
      const mv = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key];
      if (mv) nd = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + mv);
      else if (e.key === 'PageDown' || e.key === 'PageUp') nd = new Date(cur.getFullYear(), cur.getMonth() + (e.key === 'PageDown' ? 1 : -1), Math.min(cur.getDate(), 28));
    }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (ok(cur, minD, maxD)) pick(cur); return; }
    if (!nd) return;
    e.preventDefault(); e.stopPropagation();
    mark(clamp(nd), true);
  }

  function onPopKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); }
  }

  function goToday() {
    const t = new Date(today);
    if (ok(t, minD, maxD)) pick(isMonth() ? new Date(t.getFullYear(), t.getMonth(), 1) : t);
  }

  onMount(() => {
    const out = (e) => { if (open && root && !root.contains(e.target)) close(false); };
    document.addEventListener('pointerdown', out, true);
    return () => { document.removeEventListener('pointerdown', out, true); clearTimeout(closeT); };
  });
</script>

<div class="ux u431" class:is-month={mode === 'month'} bind:this={root} style="width:{width}" on:focusout={(e) => { if (open && e.relatedTarget && !root.contains(e.relatedTarget)) close(false); }}>
  <button
    bind:this={trigger}
    type="button"
    class="input u431-tr"
    class:is-empty={!value}
    {id}
    {disabled}
    aria-haspopup="dialog"
    aria-expanded={open}
    data-required={required || undefined}
    on:click={() => (open ? close(false) : openPop())}
    on:keydown={onTriggerKey}
  >
    <span>{value || placeholder}</span>
    <Calendar size={14} aria-hidden="true" />
  </button>
  <input bind:this={hidden} type="hidden" data-filter={dataFilter} data-name={dataName} {value} />

  {#if open}
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <div class="u431-c" bind:this={pop} role="dialog" tabindex="-1" aria-label={mode === 'month' ? '년월 선택' : '날짜 선택'} on:keydown={onPopKey}>
      <div class="u431-hd">
        <b aria-live="polite">{head}</b>
        <button type="button" class="u431-nav" aria-label={mode === 'month' ? '이전 해' : '이전 달'} disabled={prevOff} on:click={() => shift(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 6-6 6 6 6" /></svg></button>
        <button type="button" class="u431-nav" aria-label={mode === 'month' ? '다음 해' : '다음 달'} disabled={nextOff} on:click={() => shift(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg></button>
      </div>
      {#if mode !== 'month'}
        <div class="u431-wk" aria-hidden="true">{#each WD as w, i}<span class:sun={i === 0}>{w}</span>{/each}</div>
      {/if}
      <div class="u431-gw">
        <i class="u431-sel" bind:this={selEl} aria-hidden="true"></i>
        <div class="u431-g" bind:this={grid} role="grid" tabindex="-1" aria-label={mode === 'month' ? '월' : '날짜'} on:keydown={onGridKey}>
          {#each cells as c}
            {#if c}
              <button
                type="button"
                role="gridcell"
                class="u431-d"
                class:sun={c.sun}
                data-k={c.k}
                tabindex={c.on || (!cells.some((x) => x && x.on) && c.cur) ? 0 : -1}
                aria-selected={c.on ? 'true' : 'false'}
                aria-current={c.cur ? 'date' : undefined}
                aria-label={c.aria}
                disabled={!c.ok}
                on:click={() => pick(c.d)}>{c.label}</button>
            {:else}
              <span role="gridcell"></span>
            {/if}
          {/each}
        </div>
      </div>
      <div class="u431-ft">
        <button type="button" class="u431-today" on:click={goToday}>{mode === 'month' ? '이번 달' : '오늘'}</button>
      </div>
      <p class="u431-live" role="status">{live}</p>
    </div>
  {/if}
</div>

<style>
  /* 모션 값은 원본 그대로, 반경·굵기·색은 CHAE-KEY 토큰으로 */
  .u431 { position: relative; display: inline-block; max-width: 100%; }

  /* 트리거: app.css의 .input을 그대로 쓰고 버튼에 필요한 것만 */
  .u431-tr { display: flex; align-items: center; gap: 8px; width: 100%; text-align: left; font-family: inherit; font-variant-numeric: tabular-nums; cursor: pointer; }
  .u431-tr span { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .u431-tr.is-empty span { color: var(--text-3); }
  .u431-tr :global(svg) { flex-shrink: 0; color: var(--text-3); }
  .u431-tr:focus-visible { outline: none; }
  .u431-tr:disabled { cursor: default; }

  /* 팝오버: 트리거 아래, 왼쪽 위에서 스프링으로 커진다 */
  .u431-c { position: absolute; top: calc(100% + 4px); left: 0; z-index: 60; width: 292px; padding: 12px 12px 10px; border-radius: 8px; background: var(--bg); border: 1px solid var(--border-strong); box-shadow: var(--shadow-pop); transform-origin: top left; animation: u431-in .28s var(--ux-spring); }
  @keyframes u431-in { from { opacity: 0; transform: scale(.94); } }

  .u431-hd { display: flex; align-items: center; height: 32px; padding: 0 2px 0 8px; }
  .u431-hd b { flex: 1; font-size: 14px; font-weight: 600; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
  .u431-nav { width: 30px; height: 30px; padding: 0; border: 0; border-radius: var(--radius); display: grid; place-items: center; background: none; color: var(--ux-ink-2); cursor: pointer; transform: scale(var(--k, 1)); transition: background-color .15s, color .15s, opacity .15s, transform .4s cubic-bezier(.34,1.7,.5,1); }
  .u431-nav:hover:not(:disabled) { background: var(--ux-surface-2); color: var(--ux-ink); }
  .u431-nav:active:not(:disabled) { --k: .86; transition: transform .1s var(--ux-ease); }
  .u431-nav:disabled { opacity: .25; cursor: default; }
  .u431-nav svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }

  .u431-wk, .u431-g { display: grid; grid-template-columns: repeat(7, 1fr); }
  .u431-wk { margin-top: 4px; }
  .u431-wk span { height: 24px; display: grid; place-items: center; font-size: 11px; font-weight: 600; color: var(--ux-ink-3); }
  .u431-wk span.sun { color: var(--red); }
  .u431-gw { position: relative; overflow: hidden; }
  .u431-g { position: relative; grid-template-rows: repeat(6, 32px); outline: none; }
  .u431-g:global(.is-l) { animation: u431-l .42s cubic-bezier(.25,1,.4,1); }
  .u431-g:global(.is-r) { animation: u431-r .42s cubic-bezier(.25,1,.4,1); }
  @keyframes u431-l { from { opacity: 0; transform: translateX(44px); } }
  @keyframes u431-r { from { opacity: 0; transform: translateX(-44px); } }

  .u431-sel { position: absolute; left: 0; top: 0; width: 32px; height: 32px; border-radius: 50%; background: var(--ux-accent); box-shadow: 0 6px 14px -6px var(--ux-accent); transform: translate(var(--sx, 0px), var(--sy, 0px)) scale(var(--ss, 0)); transition: transform .5s cubic-bezier(.3,1.45,.5,1); pointer-events: none; }
  .u431-sel:global(.is-jump) { transition: none; }

  .u431-d { position: relative; z-index: 1; justify-self: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: none; font-family: inherit; font-size: 13px; font-weight: 500; font-variant-numeric: tabular-nums; color: var(--ux-ink); cursor: pointer; transition: color .2s var(--ux-ease), background-color .15s; }
  .u431-d.sun { color: var(--red); }
  .u431-d:hover:not(:disabled):not([aria-selected="true"]) { background: color-mix(in srgb, var(--ux-ink) 7%, transparent); }
  .u431-d:disabled { color: var(--ux-ink-3); opacity: .5; cursor: default; }
  .u431-d[aria-selected="true"] { color: var(--ux-accent-ink); font-weight: 600; transition: color .2s var(--ux-ease) .12s; }
  .u431-d[aria-current="date"] { font-weight: 600; color: var(--ux-accent); }
  .u431-d[aria-current="date"]::after { content: ""; position: absolute; left: 50%; bottom: 3px; width: 4px; height: 4px; margin-left: -2px; border-radius: 50%; background: currentColor; }
  .u431-d[aria-current="date"][aria-selected="true"] { color: var(--ux-accent-ink); }
  .u431 .u431-d:focus-visible, .u431 .u431-nav:focus-visible, .u431 .u431-today:focus-visible { outline: 2px solid var(--ux-accent); outline-offset: 1px; }

  /* 년월: 4×3, 동그라미 대신 알약 */
  .is-month .u431-g { grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(3, 36px); gap: 4px 0; margin-top: 6px; }
  .is-month .u431-d { width: 60px; height: 32px; align-self: center; border-radius: var(--radius); }
  .is-month .u431-d[aria-current="date"]::after { bottom: 2px; }
  .is-month .u431-sel { width: 60px; height: 32px; border-radius: var(--radius); }

  .u431-ft { display: flex; justify-content: flex-end; margin-top: 6px; padding-top: 8px; border-top: 1px solid var(--border); }
  .u431-today { height: 26px; padding: 0 10px; border: 1px solid var(--border-strong); border-radius: var(--radius); background: var(--bg); font-family: inherit; font-size: 12px; font-weight: 500; color: var(--text-2); cursor: pointer; transition: background-color .12s, color .12s; }
  .u431-today:hover { background: var(--bg-hover); color: var(--text); }

  .u431-live { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
