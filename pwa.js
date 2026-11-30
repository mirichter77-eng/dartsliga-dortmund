(() => {
  const button = document.getElementById('app-install-button');
  const help = document.getElementById('app-help');
  const instructions = document.getElementById('app-instructions');
  const offline = document.getElementById('offline-note');
  let pending = null;
  const installed = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (installed()) help.hidden = true;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); pending = event; button.hidden = false;
    instructions.textContent = 'Installiere die Dartsliga direkt auf deinem Startbildschirm.';
  });
  button.addEventListener('click', async () => {
    if (!pending) return;
    const event = pending; pending = null; button.hidden = true;
    try { await event.prompt(); } catch (error) { console.warn(error); }
    if (!installed()) instructions.textContent = 'Alternativ im Browsermenü „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.';
  });
  window.addEventListener('appinstalled', () => { pending = null; help.hidden = true; });
  const showOffline = () => { offline.hidden = false; };
  const connection = () => { offline.hidden = navigator.onLine; };
  window.addEventListener('offline', connection);
  window.addEventListener('online', connection);
  connection();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', event => { if (event.data?.type === 'OFFLINE_FALLBACK') showOffline(); });
    navigator.serviceWorker.register('./service-worker.js').catch(error => console.warn('App-Cache nicht verfügbar:', error));
  }
})();
