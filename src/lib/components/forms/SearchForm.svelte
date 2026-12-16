<script>
  import { Search } from '@lucide/svelte';

  // Props (columns·title은 호환용)
  export let title = '검색 조건';
  export let columns = 4;
  export let onSearch = () => {};
  export let searchButtonText = '조회';
  export let searchButtonColor = 'blue';
  export let showButtons = true;

  let pulse = false;
  function run() {
    pulse = false;
    requestAnimationFrame(() => (pulse = true));
    onSearch();
  }

  // 입력칸에서 Enter = 조회
  function handleKeydown(event) {
    if (event.key === 'Enter' && event.target.tagName === 'INPUT') {
      event.preventDefault();
      run();
    }
  }
</script>

<div class="sf card" on:keydown={handleKeydown} role="search" aria-label={title}>
  <div class="inputs"><slot /></div>
  {#if showButtons}
    <div class="btns">
      <button type="button" class="btn btn-dark go" class:pulse on:click={run} on:animationend={() => (pulse = false)}>
        <Search size={14} />{searchButtonText}
      </button>
      <slot name="buttons" />
    </div>
  {/if}
</div>

<style>
  .sf { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; padding: 12px 14px; flex-shrink: 0; }
  .inputs { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px 12px; }
  .btns { display: flex; gap: 6px; flex-shrink: 0; }
  /* 조회를 누르면 돋보기가 한 번 훑는다 */
  .go.pulse :global(svg) { animation: sweep .5s var(--ux-spring); }
  @keyframes sweep { 30% { transform: translateX(-2px) rotate(-14deg) scale(1.1); } 70% { transform: translateX(2px) rotate(8deg); } }
</style>
