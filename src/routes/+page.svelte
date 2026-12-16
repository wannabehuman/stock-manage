<!-- Lucian UX/UI Prompt #426 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#426 -->
<!-- Lucian UX/UI Prompt #299 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#299 -->
<script>
  import { onMount, tick } from 'svelte';
  import {
    LayoutDashboard, Package, Clock, TriangleAlert, ArrowLeftRight, ChevronRight, CircleAlert
  } from '@lucide/svelte';
  import PageHeader from '$lib/ui/PageHeader.svelte';

  let loading = true;
  let dashboardData = null;
  let error = null;

  // #426 odometer / #299 bar 상태
  let statsEl;
  let io = null;
  let shown = false;
  let barsIn = false;
  const rm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  onMount(() => {
    load();
    return () => io?.disconnect();
  });

  async function load() {
    try {
      const response = await fetch('/api/dashboard');
      if (!response.ok) {
        throw new Error('대시보드 데이터를 불러오는데 실패했습니다.');
      }
      dashboardData = await response.json();
      loading = false;
      await tick();
      startMotion();
    } catch (err) {
      error = err.message;
      loading = false;
      console.error('Dashboard error:', err);
    }
  }

  // 최근 입출고 5건만 표시 (전체보기는 별도 메뉴에서)
  async function loadRecentTransactions() {
    try {
      const response = await fetch('/api/dashboard/recent-transactions?limit=5');
      if (response.ok) {
        const data = await response.json();
        if (dashboardData) {
          dashboardData.recentTransactions = data;
        }
      }
    } catch (err) {
      console.error('Failed to load recent transactions:', err);
    }
  }

  // 통계 데이터 계산
  $: stats = dashboardData ? [
    {
      title: '전체 재고',
      value: Number(dashboardData.summary?.total_quantity || 0).toLocaleString(),
      icon: Package,
      link: '/inbound/stock-status',
      description: '재고현황 보기'
    },
    {
      title: '유통기한 임박',
      tone: 'warn',
      value: String(dashboardData.expiring?.length || 0),
      icon: Clock,
      link: '/outbound/register',
      description: '출고등록 하기'
    },
    {
      title: '재고 부족',
      tone: 'danger',
      value: String(dashboardData.lowStock?.length || 0),
      icon: TriangleAlert,
      link: '/inbound/register',
      description: '입고등록 하기'
    }
  ] : [];

  // ---- #426: 자리마다 0~9 두 번 쌓인 띠, data-d + 10 칸에서 멈춤 ----
  const DIGITS = '01234567890123456789'.split('');
  const cols = (card) => Array.from(card.querySelectorAll('.u426-col > span'));

  function roll(list, from) {
    list.forEach((c) => {
      c.style.transition = 'none';
      c.style.setProperty('--d', from === null ? c.dataset.d : from);
    });
    void statsEl.offsetWidth;
    list.forEach((c) => {
      c.style.transition = '';
      c.style.setProperty('--d', +c.dataset.d + 10);
    });
  }

  function reveal() {
    if (shown) return;
    shown = true;
    const cards = Array.from(statsEl.querySelectorAll('.stat'));
    if (rm) {
      cards.forEach((card) => cols(card).forEach((c) => c.style.setProperty('--d', +c.dataset.d + 10)));
      return;
    }
    cards.forEach((card) => roll(cols(card), 0));
  }

  const busy = [];
  function hoverRoll(e, i) {
    if (!shown || rm || Date.now() - (busy[i] || 0) < 900) return;
    busy[i] = Date.now();
    roll(cols(e.currentTarget), null);
  }

  function startMotion() {
    if (statsEl) {
      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver((en) => {
          if (en[0].isIntersecting) { reveal(); io.disconnect(); }
        }, { threshold: 0.5 });
        io.observe(statsEl);
      } else reveal();
    }
    // #299: 막대가 0에서 차오름 (첫 페인트 후 폭 지정)
    requestAnimationFrame(() => requestAnimationFrame(() => (barsIn = true)));
  }

  function getDaysLeftColor(days) {
    if (days <= 2) return 'red';
    if (days <= 5) return 'accent';
    return 'green';
  }

  function getStockLevelColor(current, safety) {
    const shortage = safety - current;
    if (current === 0) return 'red';
    if (shortage >= safety * 0.5) return 'red';
    if (shortage >= safety * 0.3) return 'accent';
    return 'gray';
  }

  const pct = (cur, safe) => (safe > 0 ? Math.min(100, Math.max(0, (cur / safe) * 100)) : 0);

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
</script>

<svelte:head>
  <title>재고관리시스템 - 대시보드</title>
</svelte:head>

<div class="page">
  <PageHeader icon={LayoutDashboard} title="대시보드" crumbs={['홈']} desc="재고·유통기한·입출고 현황 요약" />

  <div class="page-scroll">
    {#if loading}
      <div class="grid3" aria-busy="true" aria-label="불러오는 중">
        {#each [0, 1, 2] as _}
          <div class="card stat"><div class="sk" style="width:60px"></div><div class="sk big"></div><div class="sk" style="width:80px"></div></div>
        {/each}
      </div>
      <div class="grid2">
        {#each [0, 1] as _}
          <div class="card card-pad panel">
            <div class="sk" style="width:120px"></div>
            {#each [0, 1, 2, 3, 4] as __}<div class="sk row"></div>{/each}
          </div>
        {/each}
      </div>
    {:else if error}
      <div class="err">
        <span class="empty-ic"><CircleAlert size={24} /></span>
        <p>{error}</p>
      </div>
    {:else if dashboardData}
      <!-- 통계 카드 (클릭 가능) -->
      <div class="grid3 ux" bind:this={statsEl}>
        {#each stats as stat, i}
          <a href={stat.link} class="card stat {stat.tone && Number(String(stat.value).replace(/\D/g, '')) > 0 ? 'glow-' + stat.tone : ''}" aria-label="{stat.title} {stat.value}, {stat.description}" on:pointerenter={(e) => hoverRoll(e, i)}>
            <div class="sl"><svelte:component this={stat.icon} size={14} />{stat.title}</div>
            <div class="u426-n" aria-hidden="true">
              {#each stat.value.split('') as ch, k}
                {#if /\d/.test(ch)}
                  <span class="u426-col"><span data-d={ch} style="--k:{stat.value.slice(0, k).replace(/\D/g, '').length}">{#each DIGITS as d}<b>{d}</b>{/each}</span></span>
                {:else}<i>{ch}</i>{/if}
              {/each}
            </div>
            <div class="go">{stat.description}<ChevronRight size={12} /></div>
          </a>
        {/each}
      </div>

      <div class="grid2">
        <!-- 유통기한 임박 -->
        <section class="card card-pad panel">
          <div class="card-head">
            <strong><Clock size={14} />유통기한 임박</strong>
            <p>30일 이내 만료</p>
            <span class="spacer"></span>
            <span class="badge badge-gray">{dashboardData.expiring?.length || 0}건</span>
          </div>
          <div class="list">
            {#if dashboardData.expiring && dashboardData.expiring.length > 0}
              {#each dashboardData.expiring as item}
                <div class="li">
                  <div class="main">
                    <div class="nm">{item.stock_name}</div>
                    <div class="sub"><span class="mono">{item.stock_code}</span> · <span class="num">{Number(item.quantity).toLocaleString()}{item.unit}</span> · 만료 {new Date(item.expiry_date).toLocaleDateString('ko-KR')}</div>
                  </div>
                  <span class="status status-{getDaysLeftColor(Number(item.days_until_expiry))} num">{Math.floor(Number(item.days_until_expiry))}일</span>
                </div>
              {/each}
            {:else}
              <p class="nodata pad">유통기한 임박 재고가 없습니다.</p>
            {/if}
          </div>
        </section>

        <!-- 발주 시급 재고 -->
        <section class="card card-pad panel">
          <div class="card-head">
            <strong><TriangleAlert size={14} />발주 시급 재고</strong>
            <p>안전재고 이하</p>
            <span class="spacer"></span>
            <a href="/inbound/register" class="btn btn-outline btn-sm">발주</a>
          </div>
          <div class="list">
            {#if dashboardData.lowStock && dashboardData.lowStock.length > 0}
              {#each dashboardData.lowStock as item}
                {@const cur = Number(item.current_stock)}
                {@const safe = Number(item.safety_stock)}
                {@const lv = getStockLevelColor(cur, safe)}
                <div class="li">
                  <div class="main">
                    <div class="nm">{item.stock_name}</div>
                    <div class="sub">{item.category} · <span class="mono">{item.stock_code}</span> · 부족 <span class="num">{Number(item.shortage).toLocaleString()}{item.unit}</span></div>
                    <div class="u299-tr" title="현재 {cur.toLocaleString()} / 안전 {safe.toLocaleString()}">
                      <div class="u299-fl lv-{lv}" style="width:{barsIn ? pct(cur, safe) : 0}%"></div>
                    </div>
                  </div>
                  <span class="qty num"><b class:red={lv === 'red'}>{cur.toLocaleString()}</b> / {safe.toLocaleString()}</span>
                </div>
              {/each}
            {:else}
              <p class="nodata pad">발주 시급 재고가 없습니다.</p>
            {/if}
          </div>
        </section>
      </div>

      <!-- 최근 입출고 내역 -->
      <section class="card card-pad recent">
        <div class="card-head">
          <strong><ArrowLeftRight size={14} />최근 입출고 내역</strong>
          <p>최근 5건</p>
          <span class="spacer"></span>
          <a href="/history/all" class="btn btn-ghost btn-sm">전체보기<ChevronRight size={12} /></a>
        </div>
        <div class="tbl-wrap">
          <table class="tbl">
            <thead>
              <tr><th>구분</th><th>품목코드</th><th>품목명</th><th class="r">수량</th><th>단위</th><th>일자</th><th>비고</th></tr>
            </thead>
            <tbody>
              {#if dashboardData.recentTransactions && dashboardData.recentTransactions.length > 0}
                {#each dashboardData.recentTransactions as item}
                  {@const inb = item.transaction_type === 'IN'}
                  <tr>
                    <td><span class="badge {inb ? 'badge-green' : 'badge-blue'}">{inb ? '입고' : '출고'}</span></td>
                    <td class="mono">{item.stock_code}</td>
                    <td>{item.stock_name}</td>
                    <td class="r num" class:pos={inb}>{inb ? '+' : '-'}{Number(item.quantity).toLocaleString()}</td>
                    <td>{item.unit}</td>
                    <td class="num" title={formatDate(item.transaction_date)}>{new Date(item.transaction_date).toLocaleDateString('ko-KR')}</td>
                    <td class="rm">{item.remark || '-'}</td>
                  </tr>
                {/each}
              {:else}
                <tr><td colspan="7" class="nodata pad">입출고 내역이 없습니다.</td></tr>
              {/if}
            </tbody>
          </table>
        </div>
      </section>
    {/if}
  </div>
</div>

<style>
  .page { display: flex; flex-direction: column; height: 100%; min-height: 0; }
  .grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  .grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 12px; }
  @media (max-width: 900px) { .grid3, .grid2 { grid-template-columns: 1fr; } }

  /* 스탯 카드 (CHAE-KEY StatCard) */
  .stat { display: block; padding: 12px 14px; overflow: hidden; color: inherit; text-decoration: none; transition: border-color .12s, background .12s; }
  a.stat:hover { border-color: var(--border-strong); background: var(--bg-sub); }
  .sl { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; color: var(--text-2); }
  .go { display: inline-flex; align-items: center; gap: 2px; margin-top: 6px; font-size: 12px; color: var(--text-3); }
  a.stat:hover .go { color: var(--text); }

  /* #426 odometer — motion 값 원본 그대로, 크기만 22px/600 스탯 규격 */
  .u426-n { display: flex; align-items: center; height: 28px; margin-top: 6px; font-size: 22px; line-height: 28px; font-weight: 600; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
  .u426-n i { font-style: normal; }
  .u426-col { display: block; height: 28px; overflow: hidden; }
  .u426-col > span { display: flex; flex-direction: column; transform: translateY(calc(var(--d, 0) * -28px)); transition: transform 1.3s cubic-bezier(.25,1.12,.4,1); transition-delay: calc(var(--k, 0) * 70ms); }
  .u426-col b { display: block; height: 28px; padding: 0 .5px; font-weight: inherit; text-align: center; }
  @media (prefers-reduced-motion: reduce) { .u426-col > span { transition: none !important; } }

  /* 목록 패널 */
  .panel { display: flex; flex-direction: column; height: 350px; min-width: 0; }
  .list { flex: 1; min-height: 0; overflow-y: auto; margin: 0 -16px -16px; border-top: 1px solid var(--border); }
  .li { display: flex; align-items: center; gap: 12px; padding: 8px 16px; border-bottom: 1px solid var(--border); }
  .li:hover { background: var(--bg-sub); }
  .main { flex: 1; min-width: 0; }
  .nm { font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .sub { margin-top: 1px; font-size: 12px; color: var(--text-3); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .qty { flex-shrink: 0; font-size: 12px; color: var(--text-3); }
  .qty b { font-weight: 600; color: var(--text); }
  .qty b.red { color: var(--red); }
  .pad { padding: 32px 0; }

  /* #299 막대 — 폭 전환 원본 그대로, 색은 토큰(중립 + 위험만 red) */
  .u299-tr { position: relative; height: 4px; margin-top: 6px; border-radius: 2px; background: var(--bg-active); }
  .u299-fl { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 2px; background: var(--text-3); transition: width .6s cubic-bezier(.3,1,.4,1), background .4s; }
  .u299-fl.lv-accent { background: var(--blue); }
  .u299-fl.lv-red { background: var(--red); }
  @media (prefers-reduced-motion: reduce) { .u299-fl { transition: none; } }

  /* 최근 입출고 표 */
  .recent { margin-top: 12px; }
  .tbl-wrap { overflow-x: auto; margin: 0 -16px -16px; }
  .tbl { width: 100%; border-collapse: collapse; font-size: 13px; }
  .tbl th { padding: 7px 16px; background: var(--bg-sub); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); font-size: 12px; font-weight: 600; color: var(--text-2); text-align: left; white-space: nowrap; }
  .tbl td { padding: 7px 16px; border-bottom: 1px solid var(--border); white-space: nowrap; }
  .tbl tbody tr:last-child td { border-bottom: 0; }
  .tbl tbody tr:hover td { background: var(--bg-sub); }
  .tbl .r { text-align: right; }
  .tbl td.pos { color: var(--green); }
  .tbl .rm { max-width: 160px; overflow: hidden; text-overflow: ellipsis; color: var(--text-2); }

  /* 로딩 스켈레톤 / 오류 */
  .sk { height: 10px; border-radius: 4px; background: var(--bg-active); }
  .sk.big { width: 90px; height: 22px; margin: 10px 0; }
  .sk.row { height: 28px; margin-top: 10px; }
  .err { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 80px 0; }
  .err p { margin: 0; font-size: 13px; color: var(--text-2); }

  /* 경고 카드: 테두리와 바깥 빛이 은은하게 숨 쉬듯 반짝 (값이 0이면 꺼짐) */
  .stat.glow-danger { --glow: var(--red); }
  .stat.glow-warn { --glow: #d4a017; }
  .stat[class*='glow-'] { position: relative; border-color: color-mix(in srgb, var(--glow) 35%, var(--border)); animation: glow 2.8s ease-in-out infinite; }
  .stat[class*='glow-'] .sl :global(svg) { color: var(--glow); }
  .stat[class*='glow-']::after { content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: color-mix(in srgb, var(--glow) 7%, transparent); opacity: 0; animation: glow-fill 2.8s ease-in-out infinite; }
  @keyframes glow { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--glow) 0%, transparent); } 50% { box-shadow: 0 0 0 3px color-mix(in srgb, var(--glow) 14%, transparent), 0 0 18px -2px color-mix(in srgb, var(--glow) 28%, transparent); } }
  @keyframes glow-fill { 50% { opacity: 1; } }
  .stat.glow-warn { animation-delay: -1.4s; }
  .stat.glow-warn::after { animation-delay: -1.4s; }
  @media (prefers-reduced-motion: reduce) { .stat[class*='glow-'], .stat[class*='glow-']::after { animation: none; } }
</style>
