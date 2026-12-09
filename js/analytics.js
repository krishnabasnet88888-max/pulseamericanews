(function () {
  'use strict';
  function send(name, data) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name }, data || {}));
  }
  send('page_view', { page_path: location.pathname, page_title: document.title });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;
    if (a.origin !== location.origin) send('outbound_click', { link_url: a.href });
  });
})();
