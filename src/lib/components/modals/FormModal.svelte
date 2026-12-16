<script>
  import { X, LoaderCircle } from '@lucide/svelte';
  import { createEventDispatcher } from 'svelte';
  import Select from '$lib/ui/Select.svelte';

  // Props
  export let open = false;
  export let title = '폼 모달';
  export let size = 'md'; // xs, sm, md, lg, xl
  export let fields = []; // 필드 정의 배열
  export let formData = {}; // 폼 데이터
  export let submitText = '저장';
  export let cancelText = '취소';
  export let loading = false;
  export let validationErrors = {};

  const dispatch = createEventDispatcher();
  const formId = `form-modal-${Math.random().toString(36).slice(2, 8)}`;
  const widths = { xs: '360px', sm: '440px', md: '560px', lg: '720px', xl: '960px' };

  // 폼 데이터 로컬 복사본
  let localFormData = { ...formData };

  // 폼 데이터가 변경될 때 로컬 복사본 업데이트
  $: if (open) {
    localFormData = { ...formData };
  }

  function handleSubmit() {
    dispatch('submit', localFormData);
  }

  function handleCancel() {
    localFormData = { ...formData }; // 원래 데이터로 복원
    dispatch('cancel');
  }

  function handleClose() {
    localFormData = { ...formData }; // 원래 데이터로 복원
    dispatch('close');
  }

  // X·배경·Esc 로 닫기 (기존 flowbite Modal 동작과 동일: open=false 후 close 이벤트)
  function dismiss() {
    open = false;
    handleClose();
  }

  function getFieldValue(field) {
    return localFormData[field.name] || field.defaultValue || '';
  }

  function setFieldValue(field, value) {
    localFormData = { ...localFormData, [field.name]: value };
  }

  function getFieldError(fieldName) {
    return validationErrors[fieldName] || '';
  }

  function hasFieldError(fieldName) {
    return !!validationErrors[fieldName];
  }
</script>

<svelte:window on:keydown={(e) => open && e.key === 'Escape' && dismiss()} />

{#if open}
  <div class="backdrop" on:click|self={dismiss} role="presentation">
    <div class="modal" style:width={widths[size] || widths.md} role="dialog" aria-modal="true" aria-label={title}>
      <div class="head">
        <h3>{title}</h3>
        <button type="button" class="icon-btn" aria-label="닫기" on:click={dismiss}><X size={16} /></button>
      </div>

      <form id={formId} class="body" novalidate on:submit|preventDefault={handleSubmit}>
        {#each fields as field}
          <div class="field">
            {#if field.type === 'checkbox'}
              <label class="check">
                <input
                  id={field.name}
                  type="checkbox"
                  checked={getFieldValue(field)}
                  disabled={field.disabled || loading}
                  on:change={(e) => setFieldValue(field, e.target.checked)}
                />
                <span>{field.label}{#if field.required}<span class="req">*</span>{/if}</span>
              </label>

            {:else if field.type === 'custom'}
              <!-- 커스텀 필드는 슬롯으로 처리 -->
              <slot name="custom-field" {field} value={getFieldValue(field)} setValue={(value) => setFieldValue(field, value)} />

            {:else}
              <label for={field.name}>
                {field.label}{#if field.required}<span class="req">*</span>{/if}
              </label>

              {#if field.type === 'input' || field.type === 'text' || field.type === 'email'}
                <input
                  id={field.name}
                  class="input"
                  class:err={hasFieldError(field.name)}
                  type={field.type === 'email' ? 'email' : (field.inputType || 'text')}
                  value={getFieldValue(field)}
                  placeholder={field.placeholder || ''}
                  required={field.required || false}
                  disabled={field.disabled || loading}
                  on:input={(e) => setFieldValue(field, e.target.value)}
                />
              {:else if field.type === 'number'}
                <input
                  id={field.name}
                  class="input num"
                  class:err={hasFieldError(field.name)}
                  type="number"
                  value={getFieldValue(field)}
                  placeholder={field.placeholder || ''}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  required={field.required || false}
                  disabled={field.disabled || loading}
                  on:input={(e) => setFieldValue(field, parseFloat(e.target.value) || '')}
                />
              {:else if field.type === 'date'}
                <input
                  id={field.name}
                  class="input"
                  class:err={hasFieldError(field.name)}
                  type="date"
                  value={getFieldValue(field)}
                  required={field.required || false}
                  disabled={field.disabled || loading}
                  on:input={(e) => setFieldValue(field, e.target.value)}
                />
              {:else if field.type === 'select'}
                <Select
                  id={field.name}
                  invalid={hasFieldError(field.name)}
                  bind:value={localFormData[field.name]}
                  required={field.required || false}
                  disabled={field.disabled || loading}
                  placeholder={field.placeholder || '선택하세요'}
                  options={(field.options || []).map((o) => ({ value: o.value, label: o.name }))}
                />
              {:else if field.type === 'textarea'}
                <textarea
                  id={field.name}
                  class="input"
                  class:err={hasFieldError(field.name)}
                  value={getFieldValue(field)}
                  placeholder={field.placeholder || ''}
                  rows={field.rows || 3}
                  required={field.required || false}
                  disabled={field.disabled || loading}
                  on:input={(e) => setFieldValue(field, e.target.value)}
                ></textarea>
              {/if}
            {/if}

            {#if hasFieldError(field.name)}
              <p class="err-msg">{getFieldError(field.name)}</p>
            {/if}
          </div>
        {/each}

        <!-- 커스텀 필드 추가 슬롯 -->
        <slot name="additional-fields" {localFormData} setValue={setFieldValue} />
      </form>

      <div class="foot">
        <button type="button" class="btn btn-outline" disabled={loading} on:click={handleCancel}>
          {cancelText}
        </button>
        <button type="submit" form={formId} class="btn btn-dark" disabled={loading}>
          {#if loading}<LoaderCircle size={14} class="fm-spin" />{/if}
          {submitText}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .backdrop { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 24px; background: rgba(9,9,11,.4); animation: fade .18s ease-out; }
  .modal { display: flex; flex-direction: column; max-width: calc(100vw - 48px); max-height: calc(100vh - 48px); background: var(--bg); border: 1px solid var(--border-strong); border-radius: 8px; box-shadow: var(--shadow-pop); overflow: hidden; animation: pop .32s cubic-bezier(.34,1.45,.64,1); }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 48px; padding: 0 12px 0 20px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
  .head h3 { margin: 0; font-size: 15px; font-weight: 600; }
  .body { flex: 1; min-height: 0; overflow: auto; display: flex; flex-direction: column; gap: 14px; padding: 16px 20px; }
  .foot { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--border); flex-shrink: 0; }
  .req { margin-left: 2px; color: var(--red); }
  .check { display: inline-flex; align-items: center; gap: 8px; font-size: 13px; color: var(--text); cursor: pointer; }
  .check input { width: 14px; height: 14px; margin: 0; accent-color: var(--text); }
  .input.err { border-color: var(--red); }
  .err-msg { margin: 0; font-size: 12px; color: var(--red); }
  :global(.fm-spin) { animation: spin .8s linear infinite; }
  @keyframes fade { from { opacity: 0; } }
  @keyframes pop { from { opacity: 0; transform: scale(.96); } }
  @keyframes spin { to { transform: rotate(360deg); } }
</style>
