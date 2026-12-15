(function () {
  'use strict';
  var key = 'hilex-analytics-consent-v1';
  var allowedPaths = new Set(['/', '/index.html', '/about.html', '/contact.html', '/privacy-policy.html', '/terms-and-conditions.html']);
  var choice = null;
  var loaded = false;
  var previousFocus = null;
  try { choice = localStorage.getItem(key); } catch (_) {}

  function filterEvent(event) {
    if (choice !== 'accepted' || event.type !== 'pageview') return null;
    try {
      var url = new URL(event.url, location.origin);
      if (url.origin !== location.origin || !allowedPaths.has(url.pathname)) return null;
      url.search = '';
      url.hash = '';
      if (url.pathname === '/index.html') url.pathname = '/';
      return Object.assign({}, event, { url: url.href });
    } catch (_) { return null; }
  }

  function start() {
    if (loaded || choice !== 'accepted') return;
    loaded = true;
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    window.va('beforeSend', filterEvent);
    var script = document.createElement('script');
    script.defer = true;
    script.src = '/_vercel/insights/script.js';
    document.head.appendChild(script);
  }

  var notice = document.createElement('section');
  notice.className = 'analytics-notice';
  notice.lang = 'ro';
  notice.setAttribute('aria-label', 'Preferințe statistici de trafic');
  notice.innerHTML = '<div><strong>Ne ajuți să îmbunătățim HiLex?</strong><p>Cu acordul tău, folosim statistici agregate despre vizitele pe site. Nu trimitem numele, emailul sau mesajele tale. <a href="/privacy-policy.html#analytics">Confidențialitate</a></p></div><div class="analytics-actions"><button type="button" data-choice="declined">Refuz</button><button type="button" data-choice="accepted">Accept statistici</button></div>';
  function closeNotice() {
    notice.hidden = true;
    if (previousFocus && previousFocus.isConnected) previousFocus.focus();
  }
  notice.querySelectorAll('[data-choice]').forEach(function (button) {
    button.addEventListener('click', function () {
      choice = button.dataset.choice;
      try { localStorage.setItem(key, choice); } catch (_) {}
      closeNotice();
      start();
    });
  });
  notice.hidden = choice === 'accepted' || choice === 'declined';
  document.body.appendChild(notice);
  var settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'analytics-settings';
  settings.lang = 'ro';
  settings.textContent = 'Preferințe statistici';
  settings.addEventListener('click', function () {
    previousFocus = document.activeElement;
    notice.hidden = false;
    notice.querySelector('[data-choice="declined"]').focus();
  });
  var footer = document.querySelector('footer');
  if (footer) footer.appendChild(settings);
  else document.body.appendChild(settings);
  window.addEventListener('storage', function (event) {
    if (event.key !== key && event.key !== null) return;
    choice = event.key === null ? null : event.newValue;
    notice.hidden = choice === 'accepted' || choice === 'declined';
    start();
  });
  start();
}());
