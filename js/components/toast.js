/* ================================================================ */
/*  Toast: avisos no intrusivos (success | error | info)             */
/* ================================================================ */
const Toast = {
  show(message, type) {
    const root = document.getElementById('toast-root'); if (!root) return;
    const div = document.createElement('div');
    div.className = 'toast' + (type && type !== 'success' ? ' ' + type : '');
    const icon = type === 'error' ? '✕' : type === 'info' ? 'ℹ' : '✓';
    div.innerHTML = `<span style="font-size:15px">${icon}</span><span>${Utils.esc(message)}</span>`;
    root.appendChild(div);
    setTimeout(() => div.remove(), type === 'error' ? 4500 : 3200);
  },
};
