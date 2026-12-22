/* swx-auth.js — inicio de sesión obligatorio para las apps Swantex.
   Se carga después de firebase-app-compat y firebase-auth-compat.
   - Sin sesión: oculta la página y muestra el formulario de ingreso.
   - Con sesión: muestra la página y un botón pequeño para salir.
   Usuario sin "@": se completa con @swantex.app (ej. "equipo5"). */
(function () {
  if (typeof firebase === 'undefined' || !firebase.auth) return;
  var CFG = {apiKey:'AIzaSyAZkeIEa2xhXeyV6Ndy18FFJ3a6msCEyWQ',authDomain:'swantex-produccion.firebaseapp.com',projectId:'swantex-produccion',storageBucket:'swantex-produccion.firebasestorage.app',messagingSenderId:'952859382279',appId:'1:952859382279:web:c7d7190cc6a5c5eafa90a2'};
  var DOM = '@swantex.app';

  var css = 'html.swx-lock body{visibility:hidden!important}' +
    '#swxLogin{visibility:visible!important;position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;background:#0f172a;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
    '#swxLogin .bx{background:#fff;border-radius:14px;padding:26px 22px;width:min(92vw,340px);box-shadow:0 10px 40px rgba(0,0,0,.35)}' +
    '#swxLogin h2{margin:0 0 4px;font-size:20px;color:#0f172a}#swxLogin p{margin:0 0 16px;color:#64748b;font-size:13px}' +
    '#swxLogin input{width:100%;box-sizing:border-box;padding:11px 12px;margin:0 0 10px;border:1px solid #cbd5e1;border-radius:9px;font-size:16px}' +
    '#swxLogin button{width:100%;padding:11px;border:0;border-radius:9px;font-size:15px;font-weight:600;cursor:pointer}' +
    '#swxLogin .b1{background:#1e3a8a;color:#fff;margin-top:2px}#swxLogin .b2{background:#f1f5f9;color:#0f172a;margin-top:10px}' +
    '#swxLogin .er{color:#b91c1c;font-size:13px;min-height:18px;margin:6px 0 0}' +
    '#swxWho{position:fixed;left:8px;bottom:8px;z-index:2147483645;background:rgba(15,23,42,.75);color:#fff;font:12px system-ui,sans-serif;padding:4px 9px;border-radius:999px;opacity:.6}' +
    '#swxWho:hover{opacity:1}#swxWho a{color:#93c5fd;margin-left:6px;cursor:pointer;text-decoration:underline}';
  var st = document.createElement('style'); st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
  document.documentElement.classList.add('swx-lock');

  var app = firebase.apps.some(function (a) { return a.name === '[DEFAULT]'; }) ? firebase.app() : firebase.initializeApp(CFG);
  var auth = firebase.auth(app);
  try { auth.languageCode = 'es'; } catch (e) {}

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function ready(fn) { if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }

  function mostrarLogin() {
    ready(function () {
      if (document.getElementById('swxLogin')) return;
      var d = document.createElement('div'); d.id = 'swxLogin';
      d.innerHTML = '<form class="bx" autocomplete="on"><h2>Swantex</h2><p>Ingresa con la cuenta de tu equipo.</p>' +
        '<input id="swxU" name="username" placeholder="Usuario (ej. equipo5)" autocomplete="username" autocapitalize="none" required>' +
        '<input id="swxP" name="password" type="password" placeholder="Contraseña" autocomplete="current-password" required>' +
        '<button class="b1" type="submit">Entrar</button>' +
        '<button class="b2" type="button" id="swxG">Entrar con Google</button><div class="er" id="swxE"></div></form>';
      document.body.appendChild(d);
      var er = d.querySelector('#swxE');
      function fallo(e) {
        var c = (e && e.code) || '';
        er.textContent = /wrong-password|user-not-found|invalid-credential|invalid-login|invalid-email/.test(c) ? 'Usuario o contraseña incorrectos.' :
          /too-many-requests/.test(c) ? 'Demasiados intentos. Espera unos minutos.' :
          /popup-closed|cancelled-popup/.test(c) ? '' : 'No se pudo entrar. Revisa la conexión.';
      }
      d.querySelector('form').addEventListener('submit', function (ev) {
        ev.preventDefault(); er.textContent = 'Entrando…';
        var u = d.querySelector('#swxU').value.trim().toLowerCase();
        if (u && u.indexOf('@') < 0) u += DOM;
        auth.signInWithEmailAndPassword(u, d.querySelector('#swxP').value)
          .then(function () { location.reload(); }).catch(fallo);
      });
      d.querySelector('#swxG').addEventListener('click', function () {
        er.textContent = '';
        auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())
          .then(function () { location.reload(); }).catch(fallo);
      });
    });
  }

  function mostrarUsuario(u) {
    ready(function () {
      var w = document.getElementById('swxWho') || document.createElement('div');
      w.id = 'swxWho';
      w.innerHTML = esc((u.email || '').replace(DOM, '')) + '<a>Salir</a>';
      w.querySelector('a').onclick = function () { if (confirm('¿Cerrar sesión en este equipo?')) auth.signOut().then(function () { location.reload(); }); };
      document.body.appendChild(w);
    });
  }

  window.SWX_AUTH = auth;
  auth.onAuthStateChanged(function (u) {
    window.SWX_USER = u || null;
    if (u) {
      document.documentElement.classList.remove('swx-lock');
      var l = document.getElementById('swxLogin'); if (l) l.remove();
      mostrarUsuario(u);
      try { document.dispatchEvent(new CustomEvent('swx-auth', {detail: u})); } catch (e) {}
    } else {
      document.documentElement.classList.add('swx-lock');
      mostrarLogin();
    }
  });
})();
