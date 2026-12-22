/* Figura interativa do Férias Claras — estilo Kit Claro 2.0.0. */
(function () {
  'use strict';
  var fig = function (inner, box) {
    var el = document.getElementById('fig');
    if (el) el.innerHTML = '<svg viewBox="0 0 ' + (box || '480 136') + '">' + inner + '</svg>';
  };
  var R = function (x, y, w, h, c, r) {
    var rw = Math.max(0, w);
    var rad = r == null ? 8 : Math.min(r, rw / 2, h / 2);
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + rad.toFixed(1) + '" class="' + c + '"/>';
  };
  var X = function (x, y, s, c, a) {
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (c ? ' class="' + c + '"' : '') + (a ? ' text-anchor="' + a + '"' : '') + '>' + s + '</text>';
  };
  var brl = function (n) { return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

  function drawFerias(r) {
    var s = R(0, 40, 480, 56, 'fs', 14);
    if (!r || !r.brutoTotal) {
      s += R(6, 46, 360, 44, 'f1', 10) + R(370, 46, 104, 44, 'f2', 10);
      s += X(186, 28, 'Líquido a receber', '', 'middle') + X(422, 28, 'INSS + IRRF', '', 'middle');
      return fig(s, '480 136');
    }
    var W = 468;
    var pLiq = Math.max(0.08, Math.min(1, r.liquido / r.brutoTotal));
    var wLiq = W * pLiq;
    var wDesc = Math.max(0, W - wLiq);
    s += R(6, 46, Math.max(4, wLiq - (wDesc > 2 ? 2 : 0)), 44, 'f1', 10);
    s += X(Math.max(76, 6 + wLiq / 2), 28, 'Líquido ' + brl(r.liquido), 'd', 'middle');
    if (wDesc > 4) {
      s += R(6 + wLiq, 46, wDesc, 44, 'f2', 10);
      s += X(Math.min(420, 6 + wLiq + wDesc / 2), 28, 'Desc. ' + brl(r.descontos), '', 'middle');
    }
    s += X(240, 122, 'Bruto ' + brl(r.brutoTotal) + ' · INSS ' + brl(r.inss) + ' · IRRF ' + brl(r.irrf), '', 'middle');
    fig(s, '480 136');
  }

  function drawProp(r) {
    var s = R(0, 40, 480, 56, 'fs', 14);
    if (!r || !r.total) {
      s += R(6, 46, 350, 44, 'f1', 10) + R(360, 46, 114, 44, 'f2', 10);
      s += X(180, 28, 'Férias proporcionais (75%)', '', 'middle') + X(416, 28, '+ 1/3 (25%)', '', 'middle');
      return fig(s, '480 136');
    }
    var W = 468, wBase = W * 0.75, wTerco = W * 0.25;
    s += R(6, 46, wBase - 2, 44, 'f1', 10) + X(6 + wBase / 2, 28, 'Proporcional ' + brl(r.base), 'd', 'middle');
    s += R(6 + wBase, 46, wTerco, 44, 'f2', 10) + X(6 + wBase + wTerco / 2, 28, '1/3 ' + brl(r.terco), '', 'middle');
    s += X(240, 122, r.meses + '/12 avos (' + r.diasDir + ' dias) · Total bruto ' + brl(r.total), '', 'middle');
    fig(s, '480 136');
  }

  Kit.onCalc(function (d) {
    if (!d) return;
    if (d.mode === 'proporcional') drawProp(d.r);
    else drawFerias(d.r);
  });
})();
