<script>
  // 수톡 로고 (원본: sutock-logo-27-box-corner.svg). 글자·상자는 currentColor, 모서리는 브랜드색.
  export let height = 28;
  export let animate = false;
</script>

<svg class="logo" class:anim={animate} viewBox="-12 -12 261.6 176.02" height={height} width={height * 261.6 / 176.02} role="img" aria-label="수톡">
  <path class="cn" fill="none" stroke="var(--accent, #A77B4A)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" d="M4 30V4L4 4H30M207.6 4H233.6L233.6 4V30M30 148.02H4L4 148.02V122.02"/>
  <rect class="bx" x="211.6" y="126.02" width="26" height="26" rx="6" fill="currentColor"/>
  <path class="wd" fill="currentColor" d="M81.49 34.57V30.51H64.33V34.57C64.33 44.12 56.81 57.02 32.64 59.96L38.94 72.96C55.75 70.73 66.77 63.57 72.86 54.27C78.9 63.62 90.07 70.73 107.09 72.96L113.38 59.96C89.01 57.02 81.49 44.32 81.49 34.57ZM115.72 78.04H30V91.24H64.43V122.02H80.58V91.24H115.72ZM207.6 77.43H172.77V72.45H198.97V60.27H148.19V57.12H196.02V45.34H148.19V42.39H197.95V30H131.94V72.45H156.31V77.43H121.68V90.12H207.6ZM197.34 94.19H131.43V106.78H180.99V122.02H197.34Z"/>
</svg>

<style>
  .logo { display: block; flex: none; color: var(--text, #111418); overflow: visible; }
  /* 등장: 모서리가 그어지고 → 글자가 떠오르고 → 상자가 톡 떨어짐 */
  .anim .cn { stroke-dasharray: 120; animation: draw .6s cubic-bezier(.22, 1, .36, 1) both; }
  .anim .wd { animation: rise .5s cubic-bezier(.22, 1, .36, 1) .25s both; }
  .anim .bx { transform-box: fill-box; transform-origin: center; animation: drop .55s cubic-bezier(.34, 1.56, .64, 1) .55s both; }
  @keyframes draw { from { stroke-dashoffset: 120; } to { stroke-dashoffset: 0; } }
  @keyframes rise { from { opacity: 0; transform: translateY(10px); } }
  @keyframes drop { from { opacity: 0; transform: translateY(-80px) rotate(-20deg); } 40% { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .anim * { animation: none !important; } }
</style>
