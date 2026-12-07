/* Calculadoras (estimativas). Nada é enviado a servidor: tudo roda no navegador.
   Base legal resumida:
   - Gestante: ADCT art. 10, II, "b" (da confirmação da gravidez até 5 meses após o parto);
     Súmula 244 do TST (desconhecimento do empregador não afasta o direito; contrato por prazo determinado);
     indenização substitutiva = salários + 13º + férias com 1/3 + FGTS com 40% do período restante.
   - Rescisão: CLT arts. 477, 484-A, 487; Lei 12.506/2011 (aviso proporcional); Súmulas 171 e 261 do TST.
   - Prazo: CF art. 7º, XXIX (2 anos após o fim do contrato; últimos 5 anos). */
(function () {
  'use strict';
  var BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  var DIA = 86400000;

  function $(sel, el) { return (el || document).querySelector(sel); }
  function $all(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function data(v) { if (!v) return null; var p = v.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmt(d) { return d.toLocaleDateString('pt-BR'); }
  function addDias(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function addMeses(d, n) {
    var x = new Date(d.getFullYear(), d.getMonth() + n, 1);
    var ult = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
    x.setDate(Math.min(d.getDate(), ult));
    return x;
  }
  function addAnos(d, n) { return addMeses(d, 12 * n); }
  function dinheiro(v) {
    if (!v) return 0;
    var s = String(v).replace(/[^\d,.-]/g, '');
    if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }
  // meses (fração de 15 dias ou mais conta como mês) entre a e b
  function mesesAvos(a, b) {
    if (b < a) return 0;
    var m = 0, cur = new Date(a);
    while (true) {
      var prox = addMeses(cur, 1);
      if (prox <= addDias(b, 1)) { m++; cur = prox; } else break;
    }
    var resto = Math.round((addDias(b, 1) - cur) / DIA);
    if (resto >= 15) m++;
    return m;
  }
  function anosCompletos(a, b) {
    var n = b.getFullYear() - a.getFullYear();
    if (addAnos(a, n) > b) n--;
    return Math.max(0, n);
  }
  function linha(nome, valor, nota) {
    return '<tr><th scope="row">' + nome + (nota ? '<small>' + nota + '</small>' : '') + '</th><td' + (valor < 0 ? ' class="neg"' : '') + '>' + BRL.format(valor) + '</td></tr>';
  }
  function erro(form, msg) {
    var out = $('[data-resultado]', form.parentNode);
    out.hidden = false;
    out.innerHTML = '<p class="calc-erro" role="alert">' + msg + '</p>';
  }
  function mostrar(form, html, origem) {
    var out = $('[data-resultado]', form.parentNode);
    var wa = form.getAttribute('data-wa-msg') || 'Olá! Fiz uma simulação no site e gostaria de uma análise do meu caso.';
    var num = document.documentElement.getAttribute('data-wa') || '';
    out.hidden = false;
    out.innerHTML = html +
      '<p class="calc-aviso"><strong>Valor estimado, não substitui a análise do seu caso.</strong> Convenção coletiva, adicionais, comissões, horas extras, descontos de INSS e imposto de renda e outros detalhes podem mudar o resultado.</p>' +
      '<a class="btn btn-wa" target="_blank" rel="noopener" data-wa="' + origem + '" href="https://wa.me/' + num + '?text=' + encodeURIComponent(wa) + '">' +
      '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' +
      '<span>Quero uma análise do meu caso</span></a>';
    out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    out.focus({ preventScroll: true });
  }

  /* ---------- Estabilidade da gestante ---------- */
  function gestante(form) {
    var sit = (form.querySelector('[name=situacao]:checked') || {}).value || 'demitida';
    var base = (form.querySelector('[name=base]:checked') || {}).value || 'dpp';
    var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    var dem = data(form.demissao && form.demissao.value);
    var ref = sit === 'demitida' ? dem : hoje;
    if (sit === 'demitida' && !dem) return erro(form, 'Informe a data da demissão.');
    var parto;
    if (base === 'dpp') {
      parto = data(form.parto.value);
      if (!parto) return erro(form, 'Informe a data prevista do parto (ou a data em que o bebê nasceu).');
    } else {
      var sem = parseInt(form.semanas.value, 10);
      if (!(sem >= 1 && sem <= 42)) return erro(form, 'Informe as semanas de gestação (de 1 a 42).');
      parto = addDias(ref, (40 - sem) * 7);
    }
    var fim = addMeses(parto, 5);
    var licIni = parto, licFim = addDias(parto, 119);
    var h = '<h3>Resultado da simulação</h3>';
    h += '<ul class="calc-datas">' +
      '<li><span>Parto ' + (base === 'dpp' ? 'informado' : 'estimado (40 semanas)') + '</span><b>' + fmt(parto) + '</b></li>' +
      '<li><span>Estabilidade vai até</span><b>' + fmt(fim) + '</b></li>' +
      '<li><span>Licença-maternidade (120 dias, se começar no parto)</span><b>' + fmt(licIni) + ' a ' + fmt(licFim) + '</b></li></ul>';

    if (sit === 'trabalhando') {
      h += '<p>Pela data informada, você tem garantia de emprego desde a confirmação da gravidez até <b>' + fmt(fim) + '</b>. Nesse período, a dispensa sem justa causa não é permitida.</p>';
      return mostrar(form, h, 'calc-gestante');
    }
    if (dem > fim) {
      h += '<p>Pela data informada, a demissão aconteceu <b>depois</b> do fim do período de estabilidade. Ainda assim, vale conferir se a rescisão foi paga corretamente.</p>';
      return mostrar(form, h, 'calc-gestante');
    }
    var sal = dinheiro(form.salario.value);
    if (!(sal > 0)) return erro(form, 'Informe o salário mensal bruto.');
    var meses = Math.max(0, (fim - dem) / DIA / 30.4375);
    var salarios = sal * meses;
    var decimo = sal / 12 * meses;
    var ferias = sal / 12 * meses * 4 / 3;
    var fgts = 0.08 * (salarios + decimo);
    var multa = 0.4 * fgts;
    var total = salarios + decimo + ferias + fgts + multa;
    h += '<p>Entre a demissão e o fim da estabilidade ficam cerca de <b>' + meses.toFixed(1).replace('.', ',') + ' meses</b>. Se não houver reintegração ao emprego, a indenização desse período costuma considerar:</p>';
    h += '<table class="calc-tab"><tbody>' +
      linha('Salários do período', salarios) +
      linha('13º salário proporcional', decimo) +
      linha('Férias proporcionais + 1/3', ferias) +
      linha('FGTS do período (8%)', fgts) +
      linha('Multa de 40% sobre esse FGTS', multa) +
      '</tbody><tfoot><tr><th scope="row">Estimativa da indenização do período</th><td>' + BRL.format(total) + '</td></tr></tfoot></table>';
    h += '<p class="calc-nota">Esse valor é separado das verbas da rescisão (saldo de salário, aviso prévio, férias e 13º já devidos). Se a estabilidade ainda não terminou, a primeira alternativa costuma ser o retorno ao trabalho. Prazo para buscar o direito: em regra, até <b>' + fmt(addAnos(dem, 2)) + '</b> (2 anos após a saída).</p>';
    mostrar(form, h, 'calc-gestante');
  }

  /* ---------- Rescisão ---------- */
  function rescisao(form) {
    var sal = dinheiro(form.salario.value);
    var adm = data(form.admissao.value), sai = data(form.saida.value);
    var mot = form.motivo.value, av = form.aviso.value;
    var venc = parseInt(form.vencidas.value, 10) || 0;
    var saldoFgts = dinheiro(form.fgts.value);
    if (!(sal > 0)) return erro(form, 'Informe o salário mensal bruto.');
    if (!adm || !sai) return erro(form, 'Informe as datas de admissão e de saída.');
    if (sai < adm) return erro(form, 'A data de saída precisa ser depois da admissão.');

    var anos = anosCompletos(adm, sai);
    var diasAviso = Math.min(90, 30 + 3 * anos);
    var itens = [];
    var dia = Math.min(30, sai.getDate());
    var saldo = sal / 30 * dia;
    itens.push(['Saldo de salário', saldo, dia + ' dia(s) trabalhados no mês']);

    var proj = sai, avisoValor = 0;
    if ((mot === 'sem_justa' || mot === 'acordo') && av === 'indenizado') {
      avisoValor = sal / 30 * diasAviso * (mot === 'acordo' ? 0.5 : 1);
      proj = addDias(sai, diasAviso);
      itens.push(['Aviso prévio indenizado', avisoValor, diasAviso + ' dias' + (mot === 'acordo' ? ', pago pela metade no acordo' : '') + ' (Lei 12.506/2011)']);
    }
    if (mot === 'pedido' && av === 'nao_cumprido') {
      avisoValor = -sal;
      itens.push(['Desconto do aviso não cumprido', avisoValor, 'a empresa pode descontar até 30 dias']);
    }

    var decimo = 0, feriasProp = 0;
    if (mot !== 'justa') {
      var iniAno = new Date(proj.getFullYear(), 0, 1);
      var m13 = Math.min(12, mesesAvos(adm > iniAno ? adm : iniAno, proj));
      decimo = sal / 12 * m13;
      itens.push(['13º salário proporcional', decimo, m13 + '/12']);
      var aniv = addAnos(adm, anosCompletos(adm, proj));
      var mf = Math.min(12, mesesAvos(aniv, proj));
      feriasProp = sal / 12 * mf * 4 / 3;
      itens.push(['Férias proporcionais + 1/3', feriasProp, mf + '/12']);
    }
    if (venc > 0) itens.push(['Férias vencidas + 1/3', sal * venc * 4 / 3, venc + ' período(s)' + (venc > 1 ? ', pode haver pagamento em dobro' : '')]);

    var meses = Math.max(1, Math.round((sai - adm) / DIA / 30.4375));
    var fgtsEstimado = !saldoFgts;
    if (!saldoFgts) saldoFgts = 0.08 * sal * meses * 13 / 12;
    var fgtsResc = 0.08 * (saldo + Math.max(0, avisoValor) + decimo);
    if (mot === 'sem_justa' || mot === 'acordo') {
      var pct = mot === 'acordo' ? 0.2 : 0.4;
      itens.push(['Multa do FGTS (' + (pct * 100) + '%)', pct * (saldoFgts + fgtsResc), fgtsEstimado ? 'saldo de FGTS estimado em ' + BRL.format(saldoFgts) : 'sobre o saldo informado']);
    }
    var total = itens.reduce(function (s, i) { return s + i[1]; }, 0);
    var nomes = { sem_justa: 'demissão sem justa causa', pedido: 'pedido de demissão', justa: 'demissão por justa causa', acordo: 'acordo (art. 484-A da CLT)' };
    var h = '<h3>Resultado da simulação: ' + nomes[mot] + '</h3>';
    h += '<table class="calc-tab"><tbody>' + itens.map(function (i) { return linha(i[0], i[1], i[2]); }).join('') +
      '</tbody><tfoot><tr><th scope="row">Total estimado da rescisão (bruto)</th><td>' + BRL.format(total) + '</td></tr></tfoot></table>';
    var extra = [];
    if (mot === 'sem_justa') extra.push('Você também pode sacar o FGTS depositado e, cumpridos os requisitos, pedir o seguro-desemprego.');
    if (mot === 'acordo') extra.push('No acordo é possível sacar até 80% do FGTS, mas não há seguro-desemprego.');
    if (mot === 'pedido') extra.push('No pedido de demissão não há multa do FGTS, saque do FGTS nem seguro-desemprego.');
    if (mot === 'justa') extra.push('Na justa causa só ficam saldo de salário e férias vencidas. Se a justa causa foi aplicada sem motivo grave e comprovado, ela pode ser discutida.');
    extra.push('O pagamento deve sair em até 10 dias após o fim do contrato (art. 477 da CLT).');
    h += '<p class="calc-nota">' + extra.join(' ') + '</p>';
    mostrar(form, h, 'calc-rescisao');
  }

  /* ---------- Prazo ---------- */
  function prazo(form) {
    var sai = data(form.saida.value);
    if (!sai) return erro(form, 'Informe a data em que você saiu da empresa.');
    var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    var lim = addAnos(sai, 2);
    var dias = Math.round((lim - hoje) / DIA);
    var h = '<h3>Resultado</h3><ul class="calc-datas"><li><span>Saída da empresa</span><b>' + fmt(sai) + '</b></li><li><span>Prazo para entrar com a ação (em regra)</span><b>' + fmt(lim) + '</b></li>' + (lim > hoje ? '<li><span>Período que pode ser cobrado, se a ação for proposta hoje</span><b>desde ' + fmt(addAnos(hoje, -5) > sai ? addAnos(hoje, -5) : addAnos(hoje, -5)) + '</b></li>' : '') + '</ul>';
    if (dias > 0) h += '<p>Faltam <b>' + dias + ' dias</b> para o fim do prazo de 2 anos.' + (dias < 120 ? ' <strong>O prazo está perto do fim.</strong>' : '') + '</p>';
    else h += '<p>Pela data informada, o prazo de 2 anos <b>já passou</b>. Existem situações específicas que mudam essa contagem; só a análise do caso confirma.</p>';
    mostrar(form, h, 'calc-prazo');
  }

  var calcs = { gestante: gestante, rescisao: rescisao, prazo: prazo };

  $all('form[data-calc]').forEach(function (form) {
    var fn = calcs[form.getAttribute('data-calc')];
    form.addEventListener('submit', function (e) { e.preventDefault(); fn(form); });
    // campos condicionais
    function sync() {
      $all('[data-se]', form).forEach(function (el) {
        var p = el.getAttribute('data-se').split('=');
        var campo = form.querySelector('[name=' + p[0] + ']:checked') || form.querySelector('[name=' + p[0] + ']');
        var ok = p[1].split('|').indexOf(campo ? campo.value : '') >= 0;
        el.hidden = !ok;
        $all('input,select', el).forEach(function (i) { i.disabled = !ok; });
      });
    }
    form.addEventListener('change', sync);
    sync();
    // máscara simples de dinheiro
    $all('[data-dinheiro]', form).forEach(function (i) {
      i.addEventListener('blur', function () { var n = dinheiro(i.value); if (n) i.value = n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); });
    });
  });
})();
