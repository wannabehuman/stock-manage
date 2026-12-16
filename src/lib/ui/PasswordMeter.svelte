<!-- Lucian UX/UI Prompt #036 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#036 -->
<script>
  /** 비밀번호 입력 + 강도 미터. bind:value, id, label, placeholder, minLen(필수 길이 규칙) */
  export let value = '';
  export let id = 'pw-' + Math.random().toString(36).slice(2, 7);
  export let label = '';
  export let placeholder = '';
  export let minLen = 6;
  export let autocomplete = 'new-password';

  let show = false;
  const RULES = [
    { k: 'len', t: `${minLen}자 이상`, f: (v) => v.length >= minLen },
    { k: 'up', t: '대문자 포함', f: (v) => /[A-Z]/.test(v) },
    { k: 'num', t: '숫자 포함', f: (v) => /\d/.test(v) },
    { k: 'sym', t: '특수문자 포함', f: (v) => /[^A-Za-z0-9]/.test(v) }
  ];
  const LV = [['입력해 주세요', 'var(--border-strong)'], ['약함', 'var(--red)'], ['보통', 'var(--accent)'], ['좋음', 'var(--amber)'], ['강함', 'var(--green)']];
  $: v = value || '';
  $: oks = RULES.map((r) => r.f(v));
  $: lv = v ? Math.max(1, oks.filter(Boolean).length) : 0;
</script>

<div class="ux u036" class:is-show={show} style="--lv:{LV[lv][1]}">
  {#if label}<label class="u036-lab" for={id}>{label}</label>{/if}
  <div class="u036-box">
    <input class="u036-in" {id} type={show ? 'text' : 'password'} {value} {placeholder} {autocomplete}
      aria-describedby="{id}-r" on:input={(e) => (value = e.currentTarget.value)} />
    <button class="u036-eye" type="button" aria-label={show ? '비밀번호 숨기기' : '비밀번호 보기'} aria-pressed={show} on:click={() => (show = !show)}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><g class="u036-lid"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /></g><circle class="u036-pupil" cx="12" cy="12" r="3" /><path class="u036-slash" d="M4 4l16 16" /></svg>
    </button>
  </div>
  <div class="u036-meter" aria-hidden="true">{#each [0, 1, 2, 3] as i}<i class:on={i < lv}></i>{/each}</div>
  <p class="u036-lv"><span>보안 강도</span><b aria-live="polite">{LV[lv][0]}</b></p>
  <ul class="u036-rules" id="{id}-r">
    {#each RULES as r, i}
      <li class="u036-r" class:ok={oks[i]}><i aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M5.5 10.5l3 3 6-6.5" /></svg></i>{r.t}</li>
    {/each}
  </ul>
</div>

<style>
  /* 모션 값은 원본 그대로, 크기·반경·색은 CHAE-KEY 폼 밀도에 맞춤 */
  .u036 { width: 100%; }
  .u036-lab { display: block; margin-bottom: 4px; font-size: 12px; font-weight: 500; color: var(--text-2); }
  .u036-box { display: flex; align-items: center; height: 32px; padding: 0 2px 0 10px; border-radius: var(--radius); background: var(--bg); box-shadow: inset 0 0 0 1px var(--border-strong); transition: box-shadow .25s; }
  .u036-box:focus-within { box-shadow: inset 0 0 0 1px var(--lv), 0 0 0 3px color-mix(in srgb, var(--lv) 18%, transparent); }
  .u036-in { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: none; font-size: 13px; letter-spacing: .04em; color: var(--text); }
  .u036-in:focus-visible { outline: none; }
  .u036-in::placeholder { color: var(--text-3); letter-spacing: 0; }
  .u036-eye { width: 28px; height: 28px; flex: none; border: 0; padding: 0; border-radius: 4px; background: none; color: var(--text-2); display: grid; place-items: center; transition: background-color .2s; }
  .u036-eye:hover { background: var(--bg-hover); }
  .u036-eye:focus-visible { outline-offset: 1px; }
  .u036-eye svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
  .u036-lid { transform-origin: 12px 12px; transition: transform .4s var(--ux-spring); }
  .u036-pupil { transform-origin: 12px 12px; transition: transform .35s var(--ux-spring) .05s; }
  .u036-slash { stroke-dasharray: 24; stroke-dashoffset: 0; transition: stroke-dashoffset .35s var(--ux-ease); }
  .u036.is-show .u036-slash { stroke-dashoffset: 24; }
  .u036:not(.is-show) .u036-pupil { transform: scale(0); }
  .u036:not(.is-show) .u036-lid { transform: scaleY(.15); }
  .u036-meter { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-top: 8px; }
  .u036-meter i { height: 4px; border-radius: 2px; background: var(--bg-active); overflow: hidden; position: relative; }
  .u036-meter i::after { content: ''; position: absolute; inset: 0; background: var(--lv); transform: scaleX(0); transform-origin: 0 50%; transition: transform .45s var(--ux-ease), background-color .4s; }
  .u036-meter i.on::after { transform: none; }
  .u036-meter i:nth-child(2)::after { transition-delay: .05s; }
  .u036-meter i:nth-child(3)::after { transition-delay: .1s; }
  .u036-meter i:nth-child(4)::after { transition-delay: .15s; }
  .u036-lv { display: flex; justify-content: space-between; margin: 6px 0 0; font-size: 12px; color: var(--text-3); }
  .u036-lv b { font-weight: 600; color: var(--lv); transition: color .4s; }
  .u036-rules { margin: 8px 0 0; padding: 10px 12px; list-style: none; border-radius: var(--radius); background: var(--bg-sub); box-shadow: inset 0 0 0 1px var(--border); display: grid; grid-template-columns: 1fr 1fr; gap: 8px 10px; }
  .u036-r { display: flex; align-items: center; gap: 7px; font-size: 12px; color: var(--text-3); transition: color .3s; }
  .u036-r i { position: relative; width: 14px; height: 14px; flex: none; border-radius: 50%; box-shadow: inset 0 0 0 1.5px var(--border-strong); transition: box-shadow .3s, background-color .3s; }
  .u036-r svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: none; stroke: #fff; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
  .u036-r path { stroke-dasharray: 14; stroke-dashoffset: 14; transition: stroke-dashoffset .3s var(--ux-ease) .1s; }
  .u036-r.ok { color: var(--text); }
  .u036-r.ok i { background: var(--green); box-shadow: none; animation: u036-pop .4s var(--ux-spring); }
  .u036-r.ok path { stroke-dashoffset: 0; }
  @keyframes u036-pop { from { transform: scale(.4); } }
</style>
