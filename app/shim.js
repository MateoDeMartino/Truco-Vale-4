// La app de escritorio corre el mismo webview que la extensión, pero sin VS Code:
// esto imita acquireVsCodeApi() para que src/webview no tenga que cambiar.
(function () {
  var KEY = 'trucovale4.state';

  function toast(text) {
    var el = document.getElementById('app-toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toast.t);
    toast.t = setTimeout(function () { el.hidden = true; }, 2500);
  }

  window.acquireVsCodeApi = function () {
    return {
      getState: function () {
        try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
      },
      setState: function (s) {
        try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* sin almacenamiento */ }
      },
      postMessage: function (msg) {
        if (!msg) return;
        if (msg.type === 'copy' && typeof msg.text === 'string' && /^[A-Z0-9]{4,8}$/.test(msg.text)) {
          navigator.clipboard.writeText(msg.text).then(
            function () { toast('Código ' + msg.text + ' copiado. Pasáselo a tu rival.'); },
            function () { toast('No se pudo copiar. El código es ' + msg.text); }
          );
        }
        // Las líneas de log ya salen por console en src/webview/log.ts (Ctrl+Shift+I para verlas).
      },
    };
  };
})();
