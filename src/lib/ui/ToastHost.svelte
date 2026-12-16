<!-- Lucian UX/UI Prompt #435 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#435 -->
<script>
  // #435 토스트: 아래에서 튀어 오르며 아이콘이 그려지고 시간 막대가 줄어든다. 최대 3개가 카드 더미로 쌓이고,
  // 커서를 올리면 펼쳐지며 시간이 멈춘다. 옆으로 밀거나 ×/Esc로 닫는다.
  // 앱에 되돌릴 동작이 없어 '실행 취소'는 빼고, 종류(ok/error/info)별 아이콘을 더했다.
  import { onMount } from 'svelte';
  import { bindToast } from './toast.js';

  let root;

  onMount(() => {
    const rg = root.querySelector('.u435-rg');
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const H = 56, GAP = 8, LIFE = 4500, MAX = 3;
    const ICON = {
      ok: '<path d="m6 12.5 4 4 8-9"/>',
      error: '<path d="M12 7v6"/><path d="M12 17h.01"/>',
      info: '<path d="M12 11v6"/><path d="M12 7h.01"/>',
    };
    let toasts = [], open = false, paused = false, leaveT = 0;

    function layout() {
      const live = toasts.filter((t) => !t.gone), n = live.length;
      live.forEach((t, k) => {
        const i = n - 1 - k;
        const y = open ? -i * (H + GAP) : -i * 11, s = open ? 1 : 1 - i * 0.055;
        t.el.style.setProperty('--y', y + 'px');
        t.el.style.setProperty('--s', s.toFixed(3));
        t.el.style.setProperty('--o', i < MAX ? 1 : 0);
        t.el.style.zIndex = String(20 - i);
        t.el.classList.toggle('is-back', !open && i > 0);
      });
      rg.style.height = (open && n > 1 ? n * H + (n - 1) * GAP : H + 20) + 'px';
    }
    function timer(t) {
      clearTimeout(t.tm);
      t.t0 = Date.now();
      if (!paused) t.tm = setTimeout(() => dismiss(t), t.left);
    }
    function bar(t, ms) {
      t.el.querySelector('.u435-pb').innerHTML = '<i style="animation-duration:' + ms + 'ms"></i>';
      t.left = ms;
      timer(t);
    }
    function make(text, kind) {
      const el = document.createElement('div');
      el.className = 'u435-t k-' + (ICON[kind] ? kind : 'ok');
      el.setAttribute('role', kind === 'error' ? 'alert' : 'status');
      el.innerHTML = '<span class="u435-ic" aria-hidden="true"><span class="ok"><svg viewBox="0 0 24 24">' + (ICON[kind] || ICON.ok) + '</svg></span></span>' +
        '<span class="u435-tx"><b></b></span><button type="button" class="u435-x" aria-label="알림 닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><span class="u435-pb" aria-hidden="true"></span>';
      el.querySelector('.u435-tx b').textContent = text;
      el.title = text;
      const t = { el };
      el.querySelector('.u435-x').addEventListener('click', () => dismiss(t));
      swipe(t);
      toasts.push(t);
      if (!rm) {
        el.classList.add('is-in');
        el.style.setProperty('--y', '84px'); el.style.setProperty('--s', '.9'); el.style.setProperty('--o', '0');
        el.style.transition = 'none';
        rg.appendChild(el);
        void el.offsetWidth;
        el.style.transition = '';
      } else rg.appendChild(el);
      bar(t, kind === 'error' ? LIFE + 1500 : LIFE);
      const live = toasts.filter((x) => !x.gone);
      if (live.length > MAX) dismiss(live[0], 0, true);
      layout();
    }
    function dismiss(t, dir, quiet) {
      if (t.gone) return;
      t.gone = true;
      clearTimeout(t.tm);
      const el = t.el;
      el.style.pointerEvents = 'none';
      const done = () => { el.remove(); const i = toasts.indexOf(t); if (i >= 0) toasts.splice(i, 1); };
      layout();
      if (rm || !el.animate) { done(); return; }
      const y = el.style.getPropertyValue('--y') || '0px', s = el.style.getPropertyValue('--s') || '1';
      if (dir) {
        const v = Math.max(1.2, Math.abs(t.v || 0)), dist = 380, dur = Math.max(160, Math.min(320, dist / v));
        el.classList.add('is-drag');
        el.animate([{ transform: 'translate3d(' + (t.dx || 0) + 'px,' + y + ',0) scale(' + s + ')', opacity: 1 }, { transform: 'translate3d(' + dir * dist + 'px,' + y + ',0) scale(' + s + ') rotate(' + dir * 6 + 'deg)', opacity: 0 }], { duration: dur, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).onfinish = done;
      } else {
        el.animate([{ opacity: quiet ? 0 : 1 }, { transform: 'translate3d(0,calc(' + y + ' + 14px),0) scale(' + (s * 0.94) + ')', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).onfinish = done;
      }
    }
    function swipe(t) {
      const el = t.el; let on = false, x0 = 0, last = [];
      el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || e.target.closest('button') || t.gone) return;
        on = true; x0 = e.clientX; t.dx = 0; t.v = 0; last = [[e.clientX, e.timeStamp]];
        el.classList.add('is-drag');
        try { el.setPointerCapture(e.pointerId); } catch { /* 무시 */ }
      });
      el.addEventListener('pointermove', (e) => {
        if (!on) return;
        t.dx = e.clientX - x0;
        last.push([e.clientX, e.timeStamp]);
        if (last.length > 5) last.shift();
        el.style.setProperty('--x', t.dx.toFixed(1) + 'px');
        el.style.opacity = String(Math.max(0.35, 1 - Math.abs(t.dx) / 320));
      });
      const end = () => {
        if (!on) return;
        on = false;
        const a = last[0], b = last[last.length - 1];
        t.v = b && a && b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0;
        el.style.opacity = '';
        if (Math.abs(t.dx) > 80 || Math.abs(t.v) > 0.6) { dismiss(t, (Math.abs(t.v) > 0.6 ? t.v : t.dx) > 0 ? 1 : -1); return; }
        el.classList.remove('is-drag');
        el.style.setProperty('--x', '0px');
        t.dx = 0;
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    }
    function setOpen(v) {
      if (open === v) return;
      open = v; paused = v;
      rg.classList.toggle('is-paused', v);
      toasts.forEach((t) => {
        if (t.gone) return;
        if (v) { clearTimeout(t.tm); t.left = Math.max(500, t.left - (Date.now() - t.t0)); } else timer(t);
      });
      layout();
    }
    rg.addEventListener('pointerenter', () => { clearTimeout(leaveT); setOpen(true); });
    rg.addEventListener('pointerleave', () => { clearTimeout(leaveT); leaveT = setTimeout(() => { if (!rg.contains(document.activeElement)) setOpen(false); }, 120); });
    rg.addEventListener('focusin', () => setOpen(true));
    rg.addEventListener('focusout', (e) => { if (!rg.contains(e.relatedTarget)) setOpen(false); });
    rg.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const el = e.target.closest('.u435-t'), t = toasts.find((x) => x.el === el);
      if (t && !t.gone) { e.preventDefault(); e.stopPropagation(); dismiss(t); }
    });

    bindToast(make);
    // 기존 코드 곳곳의 alert()도 토스트로 보낸다. 실패·오류 문구는 error 아이콘.
    // ponytail: 문구로 종류를 추정함. 정확히 하려면 호출부를 toast(msg, kind)로 바꾸면 된다.
    const nativeAlert = window.alert;
    window.alert = (m) => make(String(m ?? ''), /실패|오류|에러|없습니다|확인해|입력해|만료|error/i.test(String(m)) ? 'error' : 'ok');

    return () => {
      bindToast(null);
      window.alert = nativeAlert;
      clearTimeout(leaveT);
      toasts.forEach((t) => clearTimeout(t.tm));
    };
  });
</script>

<div class="ux u435" bind:this={root}>
  <section class="u435-rg" aria-label="알림"></section>
</div>

<style>
  /* 화면 오른쪽 아래 고정. 카드 모양·곡선·시간은 #435 값, 반경만 8px로 */
  .u435 { position: fixed; right: 20px; bottom: 20px; z-index: 1000; width: 360px; max-width: calc(100vw - 40px); pointer-events: none; }
  .u435 :global(.u435-rg) { position: relative; height: 76px; pointer-events: auto; }
  .u435 :global(.u435-rg:empty) { pointer-events: none; }
  .u435 :global(.u435-t) { position: absolute; left: 0; right: 0; bottom: 0; height: 56px; display: flex; align-items: center; gap: 11px; padding: 0 8px 0 14px; border-radius: 8px; background: var(--ux-surface); box-shadow: 0 0 0 1px var(--ux-line-2), 0 14px 30px -14px var(--ux-shadow-strong), 0 2px 6px -2px var(--ux-shadow); transform-origin: 50% 100%; transform: translate3d(var(--x,0px),var(--y,0px),0) scale(var(--s,1)); opacity: var(--o,1); transition: transform .62s cubic-bezier(.3,1.42,.52,1), opacity .3s var(--ux-ease); touch-action: pan-y; user-select: none; -webkit-user-select: none; cursor: grab; }
  .u435 :global(.u435-t.is-drag) { transition: opacity .3s var(--ux-ease); cursor: grabbing; }
  .u435 :global(.u435-t > *) { transition: opacity .25s var(--ux-ease); }
  .u435 :global(.u435-t.is-back > *) { opacity: 0; }
  .u435 :global(.u435-ic) { position: relative; flex: none; width: 22px; height: 22px; }
  .u435 :global(.u435-ic > span) { position: absolute; inset: 0; border-radius: 50%; display: grid; place-items: center; }
  .u435 :global(.u435-ic .ok) { background: var(--tone, var(--ux-mint)); color: #fff; }
  .u435 :global(.k-error) { --tone: var(--ux-danger); }
  .u435 :global(.k-info) { --tone: var(--ux-ink-2); }
  .u435 :global(.u435-ic svg) { width: 13px; height: 13px; fill: none; stroke: currentColor; stroke-width: 2.8; stroke-linecap: round; stroke-linejoin: round; }
  .u435 :global(.u435-ic .ok path) { stroke-dasharray: 18; stroke-dashoffset: 18; animation: u435-draw .4s var(--ux-ease) .22s forwards; }
  .u435 :global(.u435-t.is-in .u435-ic .ok) { animation: u435-pop .5s cubic-bezier(.34,1.7,.5,1) .08s both; }
  @keyframes -global-u435-draw { to { stroke-dashoffset: 0; } }
  @keyframes -global-u435-pop { from { transform: scale(.3); } }
  .u435 :global(.u435-tx) { flex: 1; min-width: 0; display: grid; }
  .u435 :global(.u435-tx b) { font-size: 13px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .u435 :global(.u435-x) { flex: none; width: 26px; height: 26px; padding: 0; border: 0; border-radius: 4px; display: grid; place-items: center; background: none; color: var(--ux-ink-3); transition: background-color .15s, color .15s; }
  .u435 :global(.u435-x:hover) { background: var(--ux-surface-2); color: var(--ux-ink); }
  .u435 :global(.u435-x svg) { width: 12px; height: 12px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; }
  .u435 :global(.u435-pb) { position: absolute; left: 16px; right: 16px; bottom: 0; height: 2px; border-radius: 2px; overflow: hidden; }
  .u435 :global(.u435-pb i) { display: block; height: 100%; border-radius: inherit; background: var(--tone, var(--ux-mint)); opacity: .75; transform-origin: 0 50%; animation: u435-pb linear forwards; }
  @keyframes -global-u435-pb { from { transform: scaleX(1); } to { transform: scaleX(0); } }
  .u435 :global(.u435-rg.is-paused .u435-pb i) { animation-play-state: paused; }
  @media (prefers-reduced-motion: reduce) { .u435 :global(.u435-pb) { display: none; } }
</style>
