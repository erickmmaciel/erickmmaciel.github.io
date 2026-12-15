/* Captura da origem do lead (UTM, gclid, fbclid, landing) em sessionStorage.
   Lido por form-contato.js e enviado nos campos ocultos do formulário.
   Não altera mais a mensagem do WhatsApp. */
(function () {
  var KEY = 'origem_lead';

  function ler() {
    try { return JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }

  // 1. Captura a origem e guarda para a sessão
  try {
    var params = new URLSearchParams(window.location.search);
    var origem = ler();
    // Chegada nova com UTM ou click id: zera a origem anterior (último toque)
    if (params.get('utm_source') || params.get('gclid') || params.get('fbclid')) origem = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'].forEach(function (k) {
      var v = params.get(k);
      if (v) origem[k] = v;
    });

    // Sem UTM: infere pelo referrer externo
    if (!origem.utm_source && document.referrer) {
      var ref = document.referrer.toLowerCase();
      if (ref.indexOf('linkedin.com') !== -1 || ref.indexOf('lnkd.in') !== -1) origem.utm_source = 'linkedin';
      else if (ref.indexOf('instagram.com') !== -1) origem.utm_source = 'instagram';
      else if (ref.indexOf('facebook.com') !== -1) origem.utm_source = 'facebook';
      else if (ref.indexOf('google.') !== -1) origem.utm_source = 'google';
    }
    if (!origem.landing) origem.landing = window.location.pathname;
    sessionStorage.setItem(KEY, JSON.stringify(origem));
  } catch (e) {}
})();
