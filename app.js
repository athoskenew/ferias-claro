/* Férias Claras 2.0.0 — Calculadora de férias CLT, abono pecuniário e proporcionais. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var parse = function (el) {
    if (!el) return NaN;
    var v = String(el.value || '').trim().replace(/\./g, '').replace(',', '.');
    var n = parseFloat(v);
    return isFinite(n) ? n : NaN;
  };
  var brl = function (n) {
    return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  var tiles = function (arr) {
    return arr.map(function (t) {
      return '<div class="res-tile"><span>' + t[0] + '</span><strong>' + t[1] + '</strong></div>';
    }).join('');
  };

  // Tabela progressiva INSS (referência 2025/2026)
  function calcINSS(base) {
    var faixas = [
      [1518.00, 0.075],
      [2793.88, 0.09],
      [4190.83, 0.12],
      [8157.41, 0.14]
    ];
    var total = 0, prev = 0;
    for (var i = 0; i < faixas.length; i++) {
      var lim = faixas[i][0], aliq = faixas[i][1];
      if (base > prev) {
        total += (Math.min(base, lim) - prev) * aliq;
        prev = lim;
      }
    }
    return Math.round(total * 100) / 100;
  }

  // Tabela progressiva IRRF com comparação automática com desconto simplificado (R$ 607,20)
  function calcIRRF(baseTrib, inss, dep) {
    var dedLegal = inss + (dep * 189.59);
    var dedSimpl = 607.20;
    var base = Math.max(0, baseTrib - Math.max(dedLegal, dedSimpl));
    var aliq = 0, ded = 0;
    if (base > 4664.68) { aliq = 0.275; ded = 896.00; }
    else if (base > 3751.05) { aliq = 0.225; ded = 662.77; }
    else if (base > 2826.65) { aliq = 0.15; ded = 381.44; }
    else if (base > 2259.20) { aliq = 0.075; ded = 169.44; }
    return Math.max(0, Math.round((base * aliq - ded) * 100) / 100);
  }

  var modoEl = $('modo');
  var pFer = $('panel-ferias');
  var pProp = $('panel-proporcional');
  var resMain = $('res-main');
  var resSub = $('res-sub');
  var resGrid = $('res-grid');
  var curMode = 'ferias';

  function setMode(m) {
    curMode = m === 'proporcional' ? 'proporcional' : 'ferias';
    pFer.hidden = curMode !== 'ferias';
    pProp.hidden = curMode !== 'proporcional';
    calc();
  }

  function calcFerias() {
    var sal = parse($('f-sal'));
    var dias = parseInt($('f-dias').value || '30', 10) || 30;
    var vender = $('f-abono').value === 'sim';
    var dep = Math.max(0, parseInt($('f-dep').value || '0', 10) || 0);
    var ad13 = $('f-13').value === 'sim';

    if (!(sal > 0)) {
      resMain.textContent = '—';
      resSub.textContent = 'Informe o salário bruto mensal para calcular suas férias líquidas.';
      resGrid.innerHTML = '';
      Kit.show({ mode: 'ferias', r: null });
      return;
    }

    var diasGozo = vender ? Math.min(dias, 20) : dias;
    var diasAbono = vender ? 10 : 0;

    var valFerias = (sal / 30) * diasGozo;
    var tercoFerias = valFerias / 3;
    var baseTrib = valFerias + tercoFerias;

    var valAbono = (sal / 30) * diasAbono;
    var tercoAbono = valAbono / 3;
    var totalAbono = valAbono + tercoAbono;

    var val13 = ad13 ? (sal / 2) : 0;

    var inss = calcINSS(baseTrib);
    var irrf = calcIRRF(baseTrib, inss, dep);
    var descontos = inss + irrf;

    var brutoTotal = baseTrib + totalAbono + val13;
    var liquido = Math.max(0, brutoTotal - descontos);

    var extrasTxt = [];
    if (vender) extrasTxt.push('10 dias vendidos (isentos)');
    if (ad13) extrasTxt.push('50% do 13º');
    resMain.textContent = brl(liquido);
    resSub.textContent = 'Líquido estimado para ' + diasGozo + ' dias de descanso' + (extrasTxt.length ? ' + ' + extrasTxt.join(' + ') : '') + '.';

    var list = [
      ['Férias + 1/3 (' + diasGozo + 'd)', brl(baseTrib)],
      ['INSS + IRRF', '- ' + brl(descontos) + ' (' + brl(inss) + ' / ' + brl(irrf) + ')'],
      ['Abono pecuniário + 1/3', vender ? brl(totalAbono) + ' (isento)' : 'R$ 0,00'],
      ['Adiantamento 13º (50%)', ad13 ? brl(val13) : 'R$ 0,00']
    ];
    resGrid.innerHTML = tiles(list);
    Kit.show({
      mode: 'ferias',
      peek: brl(liquido),
      r: { brutoTotal: brutoTotal, liquido: liquido, descontos: descontos, inss: inss, irrf: irrf }
    });
  }

  function calcProporcional() {
    var sal = parse($('p-sal'));
    var meses = Math.min(12, Math.max(1, parseInt($('p-meses').value || '0', 10) || 0));
    if (!(sal > 0) || !(meses > 0)) {
      resMain.textContent = '—';
      resSub.textContent = 'Informe o salário bruto e quantos meses foram trabalhados (1 a 12).';
      resGrid.innerHTML = '';
      Kit.show({ mode: 'proporcional', r: null });
      return;
    }
    var base = (sal / 12) * meses;
    var terco = base / 3;
    var total = base + terco;
    var diasDir = Math.round((30 / 12) * meses * 10) / 10;

    resMain.textContent = brl(total);
    resSub.textContent = 'Bruto proporcional referente a ' + meses + '/12 avos (' + diasDir.toLocaleString('pt-BR') + ' dias de direito).';
    resGrid.innerHTML = tiles([
      ['Férias proporcionais', brl(base)],
      ['Adicional de 1/3', brl(terco)],
      ['Avos acumulados', meses + '/12 avos'],
      ['Dias equivalentes', diasDir.toLocaleString('pt-BR') + ' dias']
    ]);
    Kit.show({
      mode: 'proporcional',
      peek: brl(total),
      r: { base: base, terco: terco, total: total, meses: meses, diasDir: diasDir }
    });
  }

  function calc() {
    if (curMode === 'proporcional') calcProporcional();
    else calcFerias();
  }

  function loadExample() {
    if (curMode === 'ferias') {
      $('f-sal').value = '4000';
      $('f-dias').value = '30';
      $('f-abono').value = 'nao';
      $('f-dep').value = '0';
      $('f-13').value = 'nao';
    } else {
      $('p-sal').value = '4000';
      $('p-meses').value = '8';
    }
    calc();
  }

  function clearFields() {
    if (curMode === 'ferias') {
      $('f-sal').value = '';
      $('f-dep').value = '0';
    } else {
      $('p-sal').value = '';
      $('p-meses').value = '';
    }
    calc();
  }

  if (modoEl) {
    modoEl.addEventListener('change', function (e) { setMode(e.target.value); });
    modoEl.addEventListener('ct-change', function (e) { setMode((e.detail && e.detail.value) || modoEl.value); });
  }
  ['f-sal', 'f-dias', 'f-abono', 'f-dep', 'f-13', 'p-sal', 'p-meses'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
    el.addEventListener('ct-change', calc);
  });
  $('btn-ex').addEventListener('click', loadExample);
  $('btn-limpar').addEventListener('click', clearFields);

  setTimeout(loadExample, 0);
})();
