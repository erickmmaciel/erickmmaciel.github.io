/* Formulário de contato (modal). Substitui todos os pontos de contato do site:
   links wa.me e mailto de contato abrem este formulário. Sem JavaScript, os
   links originais continuam funcionando. Envia para a API de leads; faixas a
   partir de R$ 5 mil seguem para o WhatsApp, as demais veem a tela de "ainda não". */
(function () {
  var API = window.FORM_API || 'https://form.46-225-123-121.sslip.io/lead';
  var WA_FALLBACK = 'https://wa.me/5555920002140';
  var FAIXAS = [
    ['f1', 'Mais de R$ 50 mil'], ['f2', 'R$ 40 a 50 mil'], ['f3', 'R$ 30 a 40 mil'],
    ['f4', 'R$ 20 a 30 mil'], ['f5', 'R$ 10 a 20 mil'], ['f6', 'R$ 5 a 10 mil'],
    ['f7', 'Até R$ 5 mil'], ['f8', 'Não invisto em mídia paga']
  ];

  var css = '' +
    '.fc-ov{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(14,11,7,.6)}' +
    '.fc-ov.on{display:flex}' +
    '.fc-box{position:relative;width:100%;max-width:460px;max-height:92vh;overflow:auto;background:var(--paper-glow,#FAF6EE);color:var(--ink,#0E0B07);padding:32px 28px;border:1px solid var(--rule,#C9C2B3);font-family:var(--sans,sans-serif)}' +
    '.fc-x{position:absolute;top:8px;right:12px;background:none;border:0;font-size:28px;line-height:1;cursor:pointer;color:inherit}' +
    '.fc-box h2{font-family:var(--serif,serif);font-weight:400;font-size:30px;line-height:1.1;margin:0 0 6px}' +
    '.fc-box p{font-size:15px;color:var(--ink-muted,#5C544A);margin:0 0 18px}' +
    '.fc-box label{display:block;font-size:13px;margin:14px 0 6px;font-weight:500}' +
    '.fc-box select,.fc-box input[type=email],.fc-box input[type=tel]{width:100%;font:inherit;font-size:16px;padding:12px;border:1px solid var(--ink,#0E0B07);background:#fff;border-radius:0}' +
    '.fc-chk{display:flex!important;gap:10px;align-items:flex-start;font-weight:400!important;font-size:12.5px!important;color:var(--ink-muted,#5C544A);margin-top:16px!important}' +
    '.fc-chk input{margin-top:3px}' +
    '.fc-chk a{text-decoration:underline}' +
    '.fc-go{width:100%;margin-top:20px;padding:15px;border:0;background:var(--ink,#0E0B07);color:var(--paper-glow,#FAF6EE);font:inherit;font-size:16px;cursor:pointer}' +
    '.fc-go[disabled]{opacity:.5;cursor:wait}' +
    '.fc-err{color:var(--accent,#B8451F);font-size:14px;margin-top:12px;min-height:1em}' +
    '.fc-hp{position:absolute;left:-9999px;opacity:0;height:0;overflow:hidden}' +
    '.fc-end a{display:inline-block;margin-top:6px;color:var(--accent,#B8451F);text-decoration:underline}';

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var ov = document.createElement('div');
  ov.className = 'fc-ov';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-labelledby', 'fc-t');
  ov.innerHTML =
    '<div class="fc-box">' +
    '<button type="button" class="fc-x" aria-label="Fechar">&times;</button>' +
    '<div class="fc-form-wrap">' +
    '<h2 id="fc-t">Vamos conversar</h2>' +
    '<p>Três campos e você segue para o WhatsApp.</p>' +
    '<form class="fc-form" novalidate>' +
    '<label for="fc-faixa">Quanto você investe por mês em mídia paga?</label>' +
    '<select id="fc-faixa" name="faixa" required><option value="">Selecione</option>' +
    FAIXAS.map(function (f) { return '<option value="' + f[0] + '">' + f[1] + '</option>'; }).join('') +
    '</select>' +
    '<label for="fc-email">E-mail</label>' +
    '<input id="fc-email" name="email" type="email" autocomplete="email" required>' +
    '<label for="fc-tel">WhatsApp</label>' +
    '<input id="fc-tel" name="telefone" type="tel" autocomplete="tel" placeholder="(55) 99999-9999" required>' +
    '<div class="fc-hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>' +
    '<label class="fc-chk"><input type="checkbox" name="consentimento" required checked>' +
    '<span>Concordo em ter meus dados tratados para contato sobre os serviços, conforme a <a href="/privacidade/" target="_blank" rel="noopener">política de privacidade</a>.</span></label>' +
    '<div class="fc-err" role="alert"></div>' +
    '<button type="submit" class="fc-go">Enviar</button>' +
    '</form></div>' +
    '<div class="fc-end fc-ok" hidden><h2>Cadastro concluído</h2><p>Abrindo o WhatsApp para continuar a conversa…</p><a href="' + WA_FALLBACK + '">Se não abrir, toque aqui</a></div>' +
    '<div class="fc-end fc-no" hidden><h2>Ainda não é o momento</h2>' +
    '<p>Hoje trabalho com operações que investem a partir de R$ 5 mil por mês em mídia paga. Seu contato ficou registrado, e quando fizer sentido eu volto a falar com você. Enquanto isso, os artigos do blog podem ajudar.</p>' +
    '<a href="/blog/">Ver os artigos</a></div>' +
    '</div>';
  document.body.appendChild(ov);

  var box = ov.querySelector('.fc-box');
  var form = ov.querySelector('.fc-form');
  var wrap = ov.querySelector('.fc-form-wrap');
  var okEl = ov.querySelector('.fc-ok');
  var noEl = ov.querySelector('.fc-no');
  var errEl = ov.querySelector('.fc-err');
  var btn = ov.querySelector('.fc-go');
  var lastFocus = null;

  function push(ev, extra) {
    try {
      window.dataLayer = window.dataLayer || [];
      var o = { event: ev };
      for (var k in extra) o[k] = extra[k];
      window.dataLayer.push(o);
    } catch (e) {}
  }

  function abrir(origemClique) {
    lastFocus = document.activeElement;
    wrap.hidden = false; okEl.hidden = true; noEl.hidden = true;
    errEl.textContent = ''; btn.disabled = false;
    ov.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    push('form_open', { form_trigger: origemClique || '' });
    setTimeout(function () { ov.querySelector('select').focus(); }, 30);
  }
  function fechar() {
    ov.classList.remove('on');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  ov.querySelector('.fc-x').addEventListener('click', fechar);
  ov.addEventListener('mousedown', function (e) { if (e.target === ov) fechar(); });
  document.addEventListener('keydown', function (e) {
    if (!ov.classList.contains('on')) return;
    if (e.key === 'Escape') return fechar();
    if (e.key === 'Tab') {
      var f = box.querySelectorAll('button:not([hidden]),input:not([tabindex="-1"]),select,a[href]');
      f = Array.prototype.filter.call(f, function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  // Interceptação: qualquer link de WhatsApp ou e-mail de contato abre o formulário.
  // A página de privacidade mantém o e-mail (canal de direitos do titular, LGPD).
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || ov.contains(a)) return;
    var h = a.getAttribute('href') || '';
    var wa = /(^|\/\/)(wa\.me|api\.whatsapp\.com)\//.test(h);
    var mail = /^mailto:contato@erick2m\.com/i.test(h) && location.pathname.indexOf('/privacidade') !== 0;
    if (!wa && !mail) return;
    e.preventDefault();
    abrir(wa ? 'whatsapp' : 'email');
  }, true);

  function cookie(n) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + n + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : '';
  }
  function origem() {
    var o = {};
    try { o = JSON.parse(sessionStorage.getItem('origem_lead') || '{}') || {}; } catch (e) {}
    o.pagina = location.pathname;
    o.fbp = cookie('_fbp');
    o.fbc = cookie('_fbc') || (o.fbclid ? 'fb.1.' + Date.now() + '.' + o.fbclid : '');
    return o;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var faixa = d.get('faixa'), email = (d.get('email') || '').trim(), tel = (d.get('telefone') || '').trim();
    if (!faixa) return (errEl.textContent = 'Selecione a faixa de investimento.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) return (errEl.textContent = 'Informe um e-mail válido.');
    if (tel.replace(/\D/g, '').length < 10) return (errEl.textContent = 'Informe o WhatsApp com DDD.');
    if (!form.consentimento.checked) return (errEl.textContent = 'Aceite o tratamento dos dados para continuar.');
    errEl.textContent = '';
    btn.disabled = true;
    btn.textContent = 'Enviando…';
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        faixa: faixa, email: email, telefone: tel, consentimento: true,
        website: d.get('website') || '', origem: origem()
      })
    }).then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (x) {
        if (x.s === 422) throw { msg: 'Confira os dados: ' + (x.j.erro || 'valores inválidos') + '.' };
        if (!x.j.ok) throw {};
        var og = origem(), dg = tel.replace(/\D/g, '');
        if (!/^55/.test(dg) || dg.length <= 11) dg = '55' + dg;
        var gcl = og.gclid || ''; try { gcl = gcl || localStorage.getItem('gclid') || ''; } catch (e2) {}
        push('generate_lead', {
          lead_faixa: faixa, lead_qualificado: !!x.j.qualificado,
          lead_event_id: 'lead_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
          lead_email: email.toLowerCase(), lead_phone: dg,
          lead_gclid: gcl, lead_fbclid: og.fbclid || '', lead_fbc: og.fbc || '', lead_fbp: og.fbp || '',
          lead_utm_source: og.utm_source || '', lead_utm_medium: og.utm_medium || '',
          lead_utm_campaign: og.utm_campaign || '', lead_utm_term: og.utm_term || '', lead_utm_content: og.utm_content || ''
        });
        wrap.hidden = true;
        if (x.j.qualificado) {
          okEl.hidden = false;
          setTimeout(function () { location.href = x.j.whatsapp_url || WA_FALLBACK; }, 1500);
        } else {
          noEl.hidden = false;
        }
      })
      .catch(function (er) {
        btn.disabled = false;
        btn.textContent = 'Enviar';
        errEl.innerHTML = (er && er.msg) ||
          'Não consegui enviar agora. Tente de novo ou <a href="' + WA_FALLBACK + '" style="text-decoration:underline">fale pelo WhatsApp</a>.';
      });
  });
})();
