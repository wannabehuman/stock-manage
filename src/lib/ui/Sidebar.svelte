<!-- Lucian UX/UI Prompt #417 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#417 -->
<!-- Lucian UX/UI Prompt #408 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#408 -->
<script>
  import Logo from './Logo.svelte';
  // #417 접히는 사이드바: 선택 배경이 스프링으로 미끄러지고, 가장자리 버튼으로 아이콘 레일까지 출렁이며 접힘.
  // #408 계정 메뉴: 하단 계정 칩에서 메뉴가 스프링으로 뻗어 나오고 항목이 차례로 떠오름.
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';
  import {
    LayoutDashboard, Package, Tags, PackagePlus, Boxes, History, PackageMinus, ClipboardList,
    ArrowLeftRight, UserRound, Users, ChevronLeft, LogOut, ChevronsUpDown,
  } from '@lucide/svelte';

  const sections = [
    { items: [{ href: '/', icon: LayoutDashboard, label: '대시보드' }] },
    { label: '기준정보', items: [
      { href: '/master/items', icon: Package, label: '품목관리' },
      { href: '/master/codes', icon: Tags, label: '기초코드관리' },
    ] },
    { label: '입고', items: [
      { href: '/inbound/register', icon: PackagePlus, label: '입고등록' },
      { href: '/inbound/stock-status', icon: Boxes, label: '재고현황' },
      { href: '/inbound/history', icon: History, label: '입고이력조회' },
    ] },
    { label: '출고', items: [
      { href: '/outbound/register', icon: PackageMinus, label: '출고등록' },
      { href: '/outbound/history', icon: ClipboardList, label: '출고이력조회' },
    ] },
    { label: '이력', items: [{ href: '/history/all', icon: ArrowLeftRight, label: '입출고내역' }] },
    { label: '사용자', items: [
      { href: '/users/account', icon: UserRound, label: '계정관리' },
      { href: '/system/users', icon: Users, label: '회원관리' },
    ] },
  ];
  const all = sections.flatMap((s) => s.items);

  let { user = null } = $props();
  const roleMap = { admin: '관리자', manager: '매니저', user: '일반사용자' };
  const name = $derived(user?.username ?? '사용자');
  const role = $derived(roleMap[user?.role] ?? user?.role ?? '');

  // 접힘 상태는 새로고침해도 유지
  let rail = $state(typeof localStorage !== 'undefined' && localStorage.getItem('sidebarRail') === '1');
  $effect(() => { localStorage.setItem('sidebarRail', rail ? '1' : '0'); });

  // 현재 경로와 가장 길게 맞는 메뉴가 활성
  const current = $derived(
    all.filter((it) => it.href === '/' ? $page.url.pathname === '/' : $page.url.pathname.startsWith(it.href))
       .sort((a, b) => b.href.length - a.href.length)[0]?.href
  );

  let nav = $state();
  let py = $state(0);
  let noAnim = $state(true);
  // 선택 배경 하나가 고른 메뉴 자리로 미끄러진다 (접고 펼 때 자리가 바뀌므로 rail도 의존)
  $effect(() => {
    rail; current;
    const a = nav?.querySelector(`[data-href="${current}"]`);
    if (!a) return;
    // 폭 전환(.6s) 중 라벨 높이가 바뀌므로 다음 프레임과 전환 끝에서 다시 잰다
    const measure = () => (py = a.offsetTop);
    measure();
    const t = setTimeout(measure, 620);
    if (noAnim) requestAnimationFrame(() => (noAnim = false));
    return () => clearTimeout(t);
  });

  function onKey(e, i) {
    const to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : null;
    if (to === null || !all[to]) return;
    e.preventDefault();
    nav.querySelector(`[data-href="${all[to].href}"]`)?.focus();
  }

  // ---- 계정 메뉴 (#408) ----
  let menuOpen = $state(false);
  let wrap = $state(), chip = $state();
  const menuItems = [
    { icon: UserRound, label: '내 계정', href: '/users/account' },
    { icon: LogOut, label: '로그아웃', href: '/logout', out: true },
  ];
  let itemEls = $state([]);
  function openMenu(focusAt) {
    menuOpen = true;
    if (focusAt != null) requestAnimationFrame(() => itemEls[(focusAt + itemEls.length) % itemEls.length]?.focus({ preventScroll: true }));
  }
  function closeMenu(back) { if (!menuOpen) return; menuOpen = false; if (back) chip?.focus({ preventScroll: true }); }
  function chipKey(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openMenu(e.key === 'ArrowDown' ? 0 : -1); }
    else if (e.key === 'Escape' && menuOpen) { e.stopPropagation(); closeMenu(); }
  }
  function menuKey(e) {
    const i = itemEls.indexOf(document.activeElement), n = itemEls.length;
    if (e.key === 'ArrowDown') { e.preventDefault(); itemEls[(i + 1) % n].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); itemEls[(i - 1 + n) % n].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); itemEls[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); itemEls[n - 1].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu(true); }
    else if (e.key === 'Tab') closeMenu();
  }
  function outside(e) { if (menuOpen && wrap && !wrap.contains(e.target)) closeMenu(); }
</script>

<svelte:document onpointerdowncapture={outside} />

<aside class="ux sb" class:is-rail={rail} aria-label="사이드바">
  <div class="hd">
    <Logo height={rail ? 22 : 30} />
  </div>

  <nav class="nav" bind:this={nav}>
    <span class="pl" class:no-anim={noAnim} class:hide={!current} style:--py="{py}px" aria-hidden="true"></span>
    {#each sections as s}
      {#if s.label}<div class="sl"><span class="lb">{s.label}</span></div>{/if}
      {#each s.items as it}
        {@const i = all.indexOf(it)}
        <a class="it" href={it.href} data-href={it.href} title={it.label}
           aria-current={current === it.href ? 'page' : undefined}
           onkeydown={(e) => onKey(e, i)}>
          <it.icon size={18} strokeWidth={1.6} />
          <span class="lb">{it.label}</span>
        </a>
      {/each}
    {/each}
  </nav>

  <div class="ft" bind:this={wrap}>
    <div class="m" class:is-open={menuOpen} role="menu" aria-label="계정 메뉴" tabindex="-1" onkeydown={menuKey}>
      <div class="m-hd" style="--i:0"><b>{name}</b><span>{role}</span></div>
      {#each menuItems as m, k}
        {#if m.out}<div class="m-hr" role="separator" style="--i:{k + 1}"></div>{/if}
        <button type="button" class="m-it" class:is-out={m.out} role="menuitem" tabindex="-1" style="--i:{k + 2}"
                bind:this={itemEls[k]} onclick={() => { closeMenu(); goto(m.href); }}>
          <m.icon size={16} strokeWidth={1.6} /><span>{m.label}</span>
        </button>
      {/each}
    </div>
    <button type="button" class="chip" bind:this={chip} title={name}
            aria-haspopup="menu" aria-expanded={menuOpen}
            onclick={() => (menuOpen ? closeMenu() : openMenu())} onkeydown={chipKey}>
      <span class="av">{name[0]}</span>
      <span class="lb who"><b>{name}</b><small>{role}</small></span>
      <span class="lb"><ChevronsUpDown size={14} /></span>
    </button>
  </div>

  <button class="tg" type="button" aria-expanded={!rail} aria-label={rail ? '사이드바 펼치기' : '사이드바 접기'} onclick={() => (rail = !rail)}>
    <ChevronLeft size={12} strokeWidth={1.9} />
  </button>
</aside>

<style>
  /* 레이아웃에 붙는 전체 높이 사이드바. 폭 전환 곡선·라벨 지연·선택 배경 스프링은 #417 값 그대로 */
  .sb { position: relative; z-index: 20; flex-shrink: 0; display: flex; flex-direction: column; width: var(--side-w); height: 100%; padding: 12px 10px 10px; background: var(--bg-sub); border-right: 1px solid var(--border); transition: width .6s cubic-bezier(.3,1.3,.45,1); }
  .sb.is-rail { width: var(--rail-w); }

  .hd { display: flex; align-items: center; gap: 10px; height: 36px; padding-left: 8px; margin-bottom: 8px; }

  .lb { white-space: nowrap; overflow: hidden; transition: opacity .3s var(--ux-ease) .12s, transform .45s var(--ux-ease) .1s; }
  .is-rail .lb { opacity: 0; transform: translateX(-8px); transition: opacity .15s, transform .25s; pointer-events: none; }

  .nav { position: relative; flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; margin: 0 -4px; padding: 0 4px; }
  .pl { position: absolute; left: 4px; right: 4px; top: 0; height: 34px; border-radius: var(--radius); background: var(--bg); box-shadow: inset 0 0 0 1px var(--border); transform: translateY(var(--py, 0px)); transition: transform .55s cubic-bezier(.3,1.45,.5,1); }
  .pl::before { content: ''; position: absolute; left: -4px; top: 9px; bottom: 9px; width: 2px; border-radius: 0 2px 2px 0; background: var(--accent); }
  .pl.no-anim { transition: none; }
  .pl.hide { opacity: 0; }

  .sl { height: 26px; margin-top: 10px; padding: 8px 10px 0; font-size: 11px; font-weight: 500; color: var(--text-3); }
  .is-rail .sl { height: 11px; margin-top: 6px; padding: 0; border-top: 1px solid transparent; position: relative; }
  .is-rail .sl::after { content: ''; position: absolute; left: 14px; right: 14px; top: 5px; border-top: 1px solid var(--border-strong); }

  .it { position: relative; display: flex; align-items: center; gap: 10px; height: 34px; padding: 0 10px 0 11px; border-radius: var(--radius); color: var(--text-2); text-decoration: none; font-size: 13px; font-weight: 500; transition: color .2s, background .2s; }
  .it:hover { color: var(--text); }
  .it:not([aria-current]):hover { background: var(--bg-hover); }
  .it[aria-current='page'] { color: var(--text); font-weight: 600; }
  .it :global(svg) { flex: none; color: var(--text-3); transition: transform .45s var(--ux-spring), color .2s; }
  .it[aria-current='page'] :global(svg) { color: var(--text); }
  .it:active :global(svg) { transform: scale(.85); }
  .it:focus-visible { outline: 2px solid var(--ux-accent); outline-offset: -2px; box-shadow: none; }

  /* 가장자리 버튼 */
  .tg { position: absolute; right: -12px; top: 18px; z-index: 2; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: var(--bg); box-shadow: 0 0 0 1px var(--border-strong), 0 2px 6px -2px var(--ux-shadow-strong); color: var(--text-2); transition: transform .5s cubic-bezier(.3,1.6,.5,1), color .2s; }
  .tg:hover { color: var(--text); transform: scale(1.12); }
  .tg :global(svg) { transition: transform .55s cubic-bezier(.3,1.6,.5,1); }
  .is-rail .tg :global(svg) { transform: rotate(180deg); }

  /* ---- 계정 칩 + 메뉴 (#408, 아래에서 위로 펼침) ---- */
  .ft { position: relative; padding-top: 8px; border-top: 1px solid var(--border); }
  .chip { display: flex; align-items: center; gap: 10px; width: 100%; overflow: hidden; height: 40px; padding: 0 6px; border-radius: var(--radius); text-align: left; transition: background .15s; }
  .chip:hover, .chip[aria-expanded='true'] { background: var(--bg-active); }
  .av { display: grid; place-items: center; flex: none; width: 28px; height: 28px; border-radius: var(--radius); background: var(--text); color: #fff; font-size: 12px; font-weight: 600; transition: box-shadow .3s, transform .45s var(--ux-spring); }
  .chip:hover .av { transform: scale(1.05); }
  .chip:active .av { transform: scale(.94); }
  .chip[aria-expanded='true'] .av { box-shadow: 0 0 0 2px var(--bg-sub), 0 0 0 4px var(--accent); }
  .who { display: flex; flex-direction: column; flex: 1; min-width: 0; line-height: 1.2; }
  .who b { font-size: 13px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
  .who small { font-size: 11px; color: var(--text-3); }
  .chip > .lb:last-child { display: inline-flex; color: var(--text-3); }

  .m { position: absolute; left: 0; bottom: 52px; width: 208px; padding: 4px; border-radius: 8px; background: var(--bg); box-shadow: inset 0 0 0 1px var(--border-strong), var(--shadow-pop); transform-origin: 22px calc(100% + 26px); transform: scale(.16); opacity: 0; visibility: hidden; transition: transform .28s var(--ux-ease), opacity .2s, visibility 0s .28s; }
  .m.is-open { transform: none; opacity: 1; visibility: visible; transition: transform .55s var(--ux-spring), opacity .15s, visibility 0s; }
  .m > * { position: relative; opacity: 0; transform: translateY(6px); transition: opacity .15s, transform .35s var(--ux-spring); }
  .m.is-open > * { opacity: 1; transform: none; transition-delay: calc(70ms + var(--i) * 35ms); }
  .m-hd { display: flex; flex-direction: column; gap: 1px; padding: 8px 10px; }
  .m-hd b { font-size: 13px; font-weight: 600; }
  .m-hd span { font-size: 11px; color: var(--text-3); }
  .m-it { display: flex; align-items: center; gap: 10px; width: 100%; height: 34px; padding: 0 10px; border-radius: 4px; font-size: 13px; color: var(--text); text-align: left; }
  .m-it :global(svg) { color: var(--text-2); }
  .m-it:hover, .m-it:focus-visible { background: var(--bg-hover); outline: none; box-shadow: none; }
  .m-it.is-out, .m-it.is-out :global(svg) { color: var(--red); }
  .m-it.is-out:hover, .m-it.is-out:focus-visible { background: var(--red-soft); }
  .m-hr { height: 1px; margin: 4px 0; background: var(--border); }

  @media (prefers-reduced-motion: reduce) { .sb, .pl, .lb, .tg :global(svg), .m, .m > * { transition: none !important; } }
</style>
