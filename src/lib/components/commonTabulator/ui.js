/**
 * JS 문자열로 DOM을 만드는 테이블/팝업용 CHAE-KEY UI 헬퍼.
 * - icon(): lucide 아이콘 SVG 문자열 (Svelte 밖이라 @lucide/svelte 사용 불가)
 * - ensureUiStyles(): JS 모달·로딩 오버레이 스타일을 한 번만 주입 (app.css 토큰 사용)
 */

const P = {
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  loader: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
};

/** lucide 아이콘 SVG 문자열. pointer-events:none 이라 버튼 클릭 시 e.target 이 버튼으로 유지된다. */
export function icon(name, size = 14, cls = '') {
  return `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;pointer-events:none" aria-hidden="true">${P[name] || ''}</svg>`;
}

/** 행 삭제 셀 (Del_Check 등) — 클릭은 셀 cellClick 이 처리 */
export const trashCell = () => `<span class="icon-btn" style="width: 24px; height: 24px; color: var(--text-3);" title="삭제">${icon('trash')}</span>`;

/** 모달 닫기 X 버튼 */
export const closeBtn = (id) => `<button type="button" id="${id}" class="icon-btn" aria-label="닫기">${icon('x', 16)}</button>`;

/** 로딩 표시 (스피너 + 문구) */
export const loadingHTML = (text) => `<div class="ck-loading-msg">${icon('loader', 20, 'ck-spin')}<span>${text}</span></div>`;

const CSS = `
.ck-overlay { position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 24px; background: rgba(9,9,11,.4); animation: ck-fade .18s ease-out; }
.ck-modal { display: flex; flex-direction: column; width: 100%; max-width: calc(100vw - 48px); max-height: calc(100vh - 48px); background: var(--bg); border: 1px solid var(--border-strong); border-radius: 8px; box-shadow: var(--shadow-pop); overflow: hidden; color: var(--text); animation: ck-pop .32s var(--ux-spring, cubic-bezier(.34,1.45,.64,1)); }
.ck-modal-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; padding: 8px 12px 8px 20px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
.ck-modal-head h3 { margin: 0; font-size: 15px; font-weight: 600; }
.ck-modal-head p { margin: 2px 0 0; font-size: 12px; color: var(--text-3); }
.ck-modal-body { flex: 1; min-height: 0; overflow: auto; padding: 16px 20px; }
.ck-modal-foot { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--border); flex-shrink: 0; }
.ck-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 12px; }
.ck-hint { display: inline-flex; align-items: center; gap: 6px; margin: 0; font-size: 12px; color: var(--text-3); }
.ck-list { width: 100%; border-collapse: collapse; font-size: 13px; text-align: left; }
.ck-list th { position: sticky; top: 0; z-index: 1; padding: 7px 10px; background: var(--bg-sub); border-bottom: 1px solid var(--border); font-size: 12px; font-weight: 600; color: var(--text-2); }
.ck-list td { padding: 6px 10px; border-bottom: 1px solid var(--border); color: var(--text); }
.ck-list tbody tr { cursor: pointer; transition: background .12s; }
.ck-list tbody tr:hover { background: var(--bg-sub); }
.ck-list-wrap { border: 1px solid var(--border); border-radius: 6px; overflow: auto; }
.ck-loading-msg { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 32px 0; font-size: 13px; color: var(--text-3); }
.ck-error-msg { padding: 32px 0; text-align: center; font-size: 13px; color: var(--red); }
.ck-spin { animation: ck-spin .8s linear infinite; }
.tabulator-loading-overlay { position: absolute; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; background: color-mix(in srgb, var(--bg) 80%, transparent); backdrop-filter: blur(2px); border-radius: 6px; animation: ck-fade .15s ease-out; }
@keyframes ck-fade { from { opacity: 0; } }
@keyframes ck-pop { from { opacity: 0; transform: scale(.96); } }
@keyframes ck-spin { to { transform: rotate(360deg); } }
`;

export function ensureUiStyles() {
  if (typeof document === 'undefined' || document.getElementById('ck-ui-styles')) return;
  const s = document.createElement('style');
  s.id = 'ck-ui-styles';
  s.textContent = CSS;
  document.head.appendChild(s);
}
