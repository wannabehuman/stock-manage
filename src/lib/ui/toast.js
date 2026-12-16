// 전역 토스트. ToastHost(+layout)가 마운트되면 실제 구현을 연결한다. 그 전 호출은 콘솔로만.
let impl = null;
export function bindToast(fn) { impl = fn; }
/** kind: 'ok' | 'error' | 'info' */
export function toast(message, kind = 'ok') {
  if (impl) impl(String(message ?? ''), kind);
  else console.log('[toast]', kind, message);
}
