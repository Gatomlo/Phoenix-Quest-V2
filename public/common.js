// Outils communs aux pages admin « Codes » et « Marque » : appels API
// (chemins relatifs, montage sous préfixe possible), boîtes de dialogue maison
// (jamais window.alert/confirm/prompt, bloqués sur certains mobiles) et
// notification légère.
export const API = '../api/admin';

export async function apiFetch(path, options = {}) {
  const res = await fetch(API + path, { credentials: 'include', ...options });
  if (res.status === 401) {
    window.location.href = 'index.html';
    throw new Error('Non authentifié');
  }
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json().catch(() => ({})) : null;
  if (!res.ok) throw new Error(data?.error || 'Erreur serveur');
  return data;
}

export function jsonBody(method, body) {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// --- Toast ------------------------------------------------------------------
let toastEl = null;
let toastTimer = null;
export function toast(message, { error = false } = {}) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.classList.toggle('error', error);
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('on'), error ? 5000 : 2800);
}

// --- Dialogue de confirmation --------------------------------------------------
export function confirmAction(message, { title = 'Confirmer', confirmLabel = 'Confirmer', danger = true } = {}) {
  return new Promise((resolve) => {
    const dialog = document.createElement('dialog');
    dialog.className = 'app-dialog';
    dialog.innerHTML = `
      <div class="modal-content">
        <div class="modal-header"><h5 class="modal-title"></h5><button type="button" class="btn-close" data-act="cancel" aria-label="Fermer"></button></div>
        <div class="modal-body"><p class="confirm-message"></p></div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-act="cancel">Annuler</button>
          <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-act="ok"></button>
        </div>
      </div>`;
    dialog.querySelector('.modal-title').textContent = title;
    dialog.querySelector('.confirm-message').textContent = message;
    dialog.querySelector('[data-act="ok"]').textContent = confirmLabel;
    let result = false;
    dialog.addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act;
      if (act === 'ok') { result = true; dialog.close(); }
      if (act === 'cancel') dialog.close();
    });
    dialog.addEventListener('close', () => { dialog.remove(); resolve(result); });
    document.body.appendChild(dialog);
    dialog.showModal();
  });
}

// Saisie d'une valeur (ex. message à envoyer) dans une boîte maison.
export function promptAction(message, { title = 'Saisie', confirmLabel = 'Valider', placeholder = '', value = '' } = {}) {
  return new Promise((resolve) => {
    const dialog = document.createElement('dialog');
    dialog.className = 'app-dialog';
    dialog.innerHTML = `
      <form class="modal-content" method="dialog">
        <div class="modal-header"><h5 class="modal-title"></h5><button type="button" class="btn-close" data-act="cancel" aria-label="Fermer"></button></div>
        <div class="modal-body"><p class="confirm-message"></p><input type="text" class="prompt-input"></div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-act="cancel">Annuler</button>
          <button type="submit" class="btn btn-primary"></button>
        </div>
      </form>`;
    dialog.querySelector('.modal-title').textContent = title;
    dialog.querySelector('.confirm-message').textContent = message;
    const input = dialog.querySelector('.prompt-input');
    input.placeholder = placeholder;
    input.value = value;
    dialog.querySelector('[type="submit"]').textContent = confirmLabel;
    let result = null;
    dialog.addEventListener('click', (e) => { if (e.target.closest('[data-act="cancel"]')) dialog.close(); });
    dialog.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      result = input.value.trim() || null;
      dialog.close();
    });
    dialog.addEventListener('close', () => { dialog.remove(); resolve(result); });
    document.body.appendChild(dialog);
    dialog.showModal();
    input.focus();
  });
}

// Ouvre/ferme un <dialog> déjà présent dans la page (formulaires).
document.addEventListener('click', (event) => {
  const closer = event.target.closest('[data-close-modal]');
  if (closer) closer.closest('dialog')?.close();
});

export function formatDateTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('fr-BE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-BE');
}

// 1 h 05 / 2 j 3 h : durée restante lisible.
export function formatRemaining(iso) {
  if (!iso) return '—';
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return '0 h 00';
  const minutes = Math.floor(ms / 60000);
  const days = Math.floor(minutes / 1440);
  if (days >= 2) return `${days} j ${Math.floor((minutes % 1440) / 60)} h`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}
