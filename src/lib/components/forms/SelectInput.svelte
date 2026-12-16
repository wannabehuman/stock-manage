<script>
  import Select from '$lib/ui/Select.svelte';

  // Props
  export let id = '';
  export let label = '';
  export let value = '';
  export let options = []; // [{ value: '', label: '' }, ...]
  export let required = false;
  export let disabled = false;
  export let class_name = '';
  export let dataFilter = '';
  export let dataName = '';

  // Events
  export let onChange = () => {};
</script>

<div class="field {class_name}">
  {#if label}<label class="field-label" for={id}>{label}</label>{/if}
  <Select {id} bind:value {options} {required} {disabled} {dataFilter} {dataName} {onChange} />
</div>
