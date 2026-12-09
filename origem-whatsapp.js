/* Origem do lead na mensagem do WhatsApp.
   Guarda UTM/gclid/fbclid da primeira visita na sessão e, no clique em
   qualquer link wa.me, prefixa a mensagem com a origem em texto simples.
   O gclid fica só no sessionStorage, nunca na mensagem. */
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

  function nomeFonte(origem) {
    var fonte = (origem.utm_source || '').toLowerCase();
    if (!fonte) return '';
    if (fonte.indexOf('google') !== -1) {
      var medium = (origem.utm_medium || '').toLowerCase();
      var pago = origem.gclid || /cpc|ppc|paid|ads/.test(medium);
      return pago ? 'Google Ads' : 'Google';
    }
    if (fonte.indexOf('linkedin') !== -1) return 'LinkedIn';
    if (fonte.indexOf('instagram') !== -1 || fonte === 'ig') return 'Instagram';
    if (fonte.indexOf('facebook') !== -1 || fonte === 'fb') return 'Facebook';
    return fonte.charAt(0).toUpperCase() + fonte.slice(1);
  }

  function prefixo(origem) {
    var fonte = nomeFonte(origem);
    var partes = [];
    if (fonte) partes.push(fonte);
    if (origem.utm_campaign) partes.push('campanha ' + origem.utm_campaign);
    if (origem.utm_term) partes.push('palavra ' + origem.utm_term);
    if (origem.landing) partes.push('página ' + origem.landing);
    if (!partes.length) return '';
    return (fonte ? 'Olá! Vim pelo ' : 'Olá! Vim pela ') + partes.join(', ') + '. ';
  }

  // 2. No clique em link de WhatsApp, injeta a origem na mensagem
  function injetar(ev) {
    var a = ev.target && ev.target.closest
      ? ev.target.closest('a[href*="wa.me"], a[href*="api.whatsapp.com"]')
      : null;
    if (!a) return;
    try {
      var base = a.getAttribute('data-wa-href') || a.href;
      a.setAttribute('data-wa-href', base);
      var pre = prefixo(ler());
      if (!pre) return;
      var url = new URL(base);
      var texto = url.searchParams.get('text') || '';
      // Tira a saudação do texto original para não repetir "Olá"
      texto = texto.replace(/^\s*(ol[áa]|oi)(,\s*[^.!]{1,30})?[!.,]\s*/i, '');
      url.searchParams.set('text', pre + texto);
      a.href = url.toString();
    } catch (e) {}
  }
  document.addEventListener('click', injetar, true);
  document.addEventListener('auxclick', injetar, true);
})();
