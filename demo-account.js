// UI mock only. Never use these flags for authorization.
(() => {
  const byId = id => document.getElementById(id);
  const dialog = byId('accountDialog');
  const storageKey = 'free-tuner:demo-account:v1';
  let state = 'new';
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'active' || saved === 'returning') state = saved;
  } catch { /* Keep the preview usable without storage. */ }

  const translate = (tr, en) => document.documentElement.lang === 'en' ? en : tr;
  function render(message = '') {
    const active = state === 'active';
    byId('accountLabel').textContent = active ? translate('Hesabım','My account') : translate('Giriş yap','Sign in');
    byId('accountTitle').textContent = active ? translate('Hesabım','My account') : translate('Free Tuner’a giriş yap','Sign in to Free Tuner');
    byId('guest').hidden = active;
    byId('member').hidden = !active;
    byId('profileIcon').hidden = !active;
    byId('accountMessage').textContent = message;
  }
  function save(next) {
    state = next;
    try { localStorage.setItem(storageKey, next); } catch { /* In-memory demo. */ }
  }
  byId('accountButton').onclick = () => {
    render();
    dialog.showModal();
  };
  byId('googleDemo').onclick = () => {
    const first = state === 'new';
    save('active');
    render(first ? translate('Demo hesabın oluşturuldu.','Your demo account is ready.') :
      translate('Tekrar hoş geldin!','Welcome back!'));
    dialog.querySelector('form button').focus();
  };
  byId('logout').onclick = () => {
    save('returning');
    render();
    dialog.close();
  };
  byId('language').addEventListener('click', () => render());
  render();
})();
