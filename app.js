/* Farol — Fábrica de Aplicativos — carrossel infinito, descrição com narração
   legendada, fechamento automático em 7s sem interação e administração
   local com login Google opcional. Sem build, sem dependências. */
(function () {
  "use strict";

  var INTERVALO_CARROSSEL_MS = 4000;
  var LIMITE_OCIOSO_MS = 7000;
  var PALAVRAS_POR_SEGUNDO = 2.55; /* ~38 palavras ≈ 15s de narração */
  var CHAVE_STORAGE = "hub_apps_overrides_v1";

  /* ---------- lógica pura (testável em Node) ---------- */

  function indiceCircular(indice, total, direcao) {
    if (total <= 0) return 0;
    return (((indice + direcao) % total) + total) % total;
  }

  function palavrasDe(texto) {
    return String(texto || "").trim().split(/\s+/).filter(Boolean);
  }

  function duracaoNarracaoMs(texto) {
    return Math.round((palavrasDe(texto).length / PALAVRAS_POR_SEGUNDO) * 1000);
  }

  /* Temporizador de ociosidade: expira após `limiteMs` sem `reiniciar()`.
     Dependências injetáveis para teste. */
  function TemporizadorOcioso(limiteMs, aoExpirar, deps) {
    deps = deps || {};
    this.limiteMs = limiteMs;
    this.aoExpirar = aoExpirar;
    this._agendar = deps.agendar || function (fn, ms) { return setTimeout(fn, ms); };
    this._cancelar = deps.cancelar || function (id) { clearTimeout(id); };
    this._agora = deps.agora || function () { return Date.now(); };
    this._id = null;
    this._inicio = 0;
  }
  TemporizadorOcioso.prototype.iniciar = function () { this.reiniciar(); };
  TemporizadorOcioso.prototype.reiniciar = function () {
    var self = this;
    this.parar();
    this._inicio = this._agora();
    this._id = this._agendar(function () {
      self._id = null;
      self.aoExpirar();
    }, this.limiteMs);
  };
  TemporizadorOcioso.prototype.parar = function () {
    if (this._id !== null) { this._cancelar(this._id); this._id = null; }
  };
  TemporizadorOcioso.prototype.restanteMs = function () {
    if (this._id === null) return 0;
    return Math.max(0, this.limiteMs - (this._agora() - this._inicio));
  };
  TemporizadorOcioso.prototype.ativo = function () { return this._id !== null; };

  function formatarPreco(valor) {
    var numero = Number(valor) || 0;
    return "R$ " + numero.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function ehPago(app) { return (Number(app.preco) || 0) > 0; }
  function textoDoSelo(app) {
    if (ehPago(app)) return formatarPreco(app.preco);
    if (app.selo === "Pago") return "Pago";
    return app.selo || "Grátis";
  }
  function classeDoSelo(app) {
    if (ehPago(app) || app.selo === "Pago") return "selo selo-pago";
    if (app.selo === "Em breve") return "selo selo-breve";
    return "selo selo-gratis";
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      indiceCircular: indiceCircular,
      palavrasDe: palavrasDe,
      duracaoNarracaoMs: duracaoNarracaoMs,
      TemporizadorOcioso: TemporizadorOcioso,
      textoDoSelo: textoDoSelo,
      formatarPreco: formatarPreco,
      ehPago: ehPago,
      montarPayloadPix: montarPayloadPix,
      crc16Pix: crc16Pix,
      normalizarTextoPix: normalizarTextoPix,
      INTERVALO_CARROSSEL_MS: INTERVALO_CARROSSEL_MS,
      LIMITE_OCIOSO_MS: LIMITE_OCIOSO_MS
    };
  }
  if (typeof document === "undefined") return;

  /* ---------- dados (padrão + edições locais da administração) ---------- */

  function lerOverrides() {
    try {
      var bruto = window.localStorage.getItem(CHAVE_STORAGE);
      return bruto ? JSON.parse(bruto) : {};
    } catch (e) { return {}; }
  }
  function carregarApps() {
    var overrides = lerOverrides();
    return (window.HUB_APPS_PADRAO || []).map(function (padrao) {
      var app = Object.assign({}, padrao);
      var edicao = overrides[app.id];
      if (edicao) {
        ["frase", "descricao", "selo", "preco", "contrassenha", "ativo"].forEach(function (campo) {
          if (edicao[campo] !== undefined) app[campo] = edicao[campo];
        });
      }
      app.preco = Number(app.preco) || 0;
      if (app.id === "cia-do-croche") app.preco = 0; /* nunca cobrado */
      return app;
    });
  }

  var CHAVE_CONFIG = "hub_config_overrides_v1";
  var CHAVE_DESBLOQUEIOS = "hub_desbloqueios_v1";
  function carregarConfigPix() {
    var base = window.HUB_CONFIG || {};
    var config = {
      pixChave: base.pixChave || "",
      pixNome: base.pixNome || "",
      pixCidade: base.pixCidade || ""
    };
    try {
      var salvo = JSON.parse(window.localStorage.getItem(CHAVE_CONFIG) || "{}");
      ["pixChave", "pixNome", "pixCidade"].forEach(function (campo) {
        if (salvo[campo]) config[campo] = salvo[campo];
      });
    } catch (e) { /* mantém o config.js */ }
    return config;
  }
  function appDesbloqueado(appId) {
    try {
      var mapa = JSON.parse(window.localStorage.getItem(CHAVE_DESBLOQUEIOS) || "{}");
      return !!mapa[appId];
    } catch (e) { return false; }
  }
  function marcarDesbloqueado(appId) {
    try {
      var mapa = JSON.parse(window.localStorage.getItem(CHAVE_DESBLOQUEIOS) || "{}");
      mapa[appId] = true;
      window.localStorage.setItem(CHAVE_DESBLOQUEIOS, JSON.stringify(mapa));
    } catch (e) { /* sem storage: vale só nesta abertura */ }
  }

  var apps = carregarApps();
  function appsAtivos() { return apps.filter(function (a) { return a.ativo; }); }

  function el(id) { return document.getElementById(id); }
  function escaparHtml(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* ---------- carrossel infinito ---------- */

  var trilho = el("carrosselTrilho");
  var janela = el("carrosselJanela");
  var indicadoresEl = el("indicadores");
  var carrosselEl = el("carrossel");

  var posicao = 1;            /* posição no trilho (1..n; 0 e n+1 são clones) */
  var pausas = {};            /* motivos de pausa: hover, press, foco, descricao, admin, oculta */
  var timerAuto = null;
  var inicioAuto = 0;
  var restanteAuto = INTERVALO_CARROSSEL_MS;
  var timerProgresso = null;
  var deslizou = false;       /* suprime o clique após um swipe */

  function totalAtivos() { return appsAtivos().length; }
  function indiceReal() {
    var n = totalAtivos();
    return n ? (((posicao - 1) % n) + n) % n : 0;
  }
  function estaPausado() { return Object.keys(pausas).length > 0; }

  function htmlBanner(app, clone) {
    return '<button type="button" class="banner" data-app-id="' + escaparHtml(app.id) + '"' +
      ' style="--cor:' + escaparHtml(app.cor) + '"' +
      (clone ? ' tabindex="-1" aria-hidden="true"' : '') +
      ' aria-label="Conhecer ' + escaparHtml(app.nome) + ': ' + escaparHtml(app.frase) + '">' +
      '<span class="banner-foto"><img src="' + escaparHtml(app.thumb) + '" alt="' + escaparHtml(app.thumbAlt) + '" loading="' + (clone ? "lazy" : "eager") + '">' +
      '<span class="' + classeDoSelo(app) + '">' + escaparHtml(textoDoSelo(app)) + "</span></span>" +
      '<span class="banner-corpo">' +
      '<span class="banner-nome">' + escaparHtml(app.nome) + "</span>" +
      '<span class="banner-frase">' + escaparHtml(app.frase) + "</span>" +
      '<span class="banner-cta">Toque para ouvir e baixar ' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m0 0l-6-6m6 6l-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
      "</span></button>";
  }

  function montarCarrossel(manterAppId) {
    var ativos = appsAtivos();
    pararAuto();
    if (!ativos.length) {
      trilho.innerHTML = '<div class="banner"><span class="banner-corpo"><span class="banner-nome">Nenhuma aplicação ativa</span>' +
        '<span class="banner-frase">Ative ao menos uma aplicação na Administração.</span></span></div>';
      indicadoresEl.innerHTML = "";
      posicao = 1;
      aplicarPosicao(false);
      return;
    }
    var html = htmlBanner(ativos[ativos.length - 1], true);
    ativos.forEach(function (app) { html += htmlBanner(app, false); });
    html += htmlBanner(ativos[0], true);
    trilho.innerHTML = html;

    indicadoresEl.innerHTML = ativos.map(function (app, i) {
      return '<button type="button" class="indicador" role="tab" data-indice="' + i + '"' +
        ' aria-label="Ir para ' + escaparHtml(app.nome) + '"><span class="progresso"></span></button>';
    }).join("");

    var indice = 0;
    if (manterAppId) {
      var achado = ativos.findIndex(function (a) { return a.id === manterAppId; });
      if (achado >= 0) indice = achado;
    }
    posicao = indice + 1;
    aplicarPosicao(false);
    atualizarIndicadores();
    restanteAuto = INTERVALO_CARROSSEL_MS;
    agendarAuto();
  }

  function aplicarPosicao(animar) {
    trilho.classList.toggle("sem-animacao", !animar);
    trilho.style.transform = "translateX(" + (-posicao * 100) + "%)";
    if (!animar) { void trilho.offsetWidth; trilho.classList.remove("sem-animacao"); }
  }

  function atualizarIndicadores() {
    var real = indiceReal();
    var ativo = appsAtivos()[real];
    if (ativo) {
      janela.style.borderColor = ativo.cor;
      janela.style.boxShadow = "0 22px 60px rgba(0,0,0,.45), 0 0 42px " + ativo.cor + "33";
    }
    Array.prototype.forEach.call(indicadoresEl.children, function (botao, i) {
      botao.setAttribute("aria-selected", i === real ? "true" : "false");
      var barra = botao.querySelector(".progresso");
      if (barra && i !== real) barra.style.width = "0";
    });
  }

  function irParaPosicao(novaPosicao) {
    if (totalAtivos() < 2) return;
    posicao = novaPosicao;
    aplicarPosicao(true);
    atualizarIndicadores();
    restanteAuto = INTERVALO_CARROSSEL_MS;
    agendarAuto();
  }
  function proximo() { irParaPosicao(posicao + 1); }
  function anterior() { irParaPosicao(posicao - 1); }

  /* Ao terminar a animação num clone, salta sem animação para o slide real:
     é isso que faz o loop parecer infinito nos dois sentidos. */
  trilho.addEventListener("transitionend", function (evento) {
    if (evento.propertyName !== "transform") return;
    var n = totalAtivos();
    if (posicao === n + 1) { posicao = 1; aplicarPosicao(false); }
    else if (posicao === 0) { posicao = n; aplicarPosicao(false); }
    atualizarIndicadores();
  });

  function pararAuto() {
    if (timerAuto) { clearTimeout(timerAuto); timerAuto = null; }
    if (timerProgresso) { clearInterval(timerProgresso); timerProgresso = null; }
  }
  function agendarAuto() {
    pararAuto();
    carrosselEl.classList.toggle("pausado", estaPausado());
    if (estaPausado() || totalAtivos() < 2) return;
    inicioAuto = Date.now();
    timerAuto = setTimeout(function () {
      restanteAuto = INTERVALO_CARROSSEL_MS;
      proximo();
    }, restanteAuto);
    timerProgresso = setInterval(atualizarProgresso, 50);
    atualizarProgresso();
  }
  function atualizarProgresso() {
    var real = indiceReal();
    var botao = indicadoresEl.children[real];
    if (!botao) return;
    var barra = botao.querySelector(".progresso");
    if (!barra) return;
    var decorrido = INTERVALO_CARROSSEL_MS - restanteAuto + (Date.now() - inicioAuto);
    barra.style.width = Math.min(100, (decorrido / INTERVALO_CARROSSEL_MS) * 100) + "%";
  }
  function pausar(motivo) {
    if (pausas[motivo]) return;
    if (!estaPausado() && timerAuto) {
      restanteAuto = Math.max(0, restanteAuto - (Date.now() - inicioAuto));
    }
    pausas[motivo] = true;
    agendarAuto();
  }
  function retomar(motivo) {
    if (!pausas[motivo]) return;
    delete pausas[motivo];
    agendarAuto();
  }

  el("setaProxima").addEventListener("click", proximo);
  el("setaAnterior").addEventListener("click", anterior);
  indicadoresEl.addEventListener("click", function (evento) {
    var botao = evento.target.closest(".indicador");
    if (botao) irParaPosicao(Number(botao.getAttribute("data-indice")) + 1);
  });

  carrosselEl.addEventListener("mouseenter", function () { pausar("hover"); });
  carrosselEl.addEventListener("mouseleave", function () { retomar("hover"); });
  carrosselEl.addEventListener("focusin", function () { pausar("foco"); });
  carrosselEl.addEventListener("focusout", function () { retomar("foco"); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) pausar("oculta"); else retomar("oculta");
  });

  /* Toque pressionado pausa; swipe avança/volta. */
  var toqueX = null;
  janela.addEventListener("pointerdown", function (evento) {
    toqueX = evento.clientX;
    pausar("press");
  });
  janela.addEventListener("pointerup", function (evento) {
    retomar("press");
    if (toqueX === null) return;
    var dx = evento.clientX - toqueX;
    toqueX = null;
    if (Math.abs(dx) > 45) {
      deslizou = true;
      if (dx < 0) proximo(); else anterior();
      setTimeout(function () { deslizou = false; }, 350);
    }
  });
  janela.addEventListener("pointercancel", function () { toqueX = null; retomar("press"); });

  trilho.addEventListener("click", function (evento) {
    if (deslizou) return;
    var banner = evento.target.closest(".banner[data-app-id]");
    if (banner) abrirDescricao(banner.getAttribute("data-app-id"), banner);
  });

  /* ---------- grade de todas as aplicações ---------- */

  function montarGrade() {
    el("gradeLista").innerHTML = appsAtivos().map(function (app) {
      return '<button type="button" class="cartao" data-app-id="' + escaparHtml(app.id) + '"' +
        ' style="--cor:' + escaparHtml(app.cor) + '"' +
        ' aria-label="Conhecer ' + escaparHtml(app.nome) + '">' +
        '<img src="' + escaparHtml(app.thumb) + '" alt="' + escaparHtml(app.thumbAlt) + '" loading="lazy">' +
        '<span class="' + classeDoSelo(app) + '">' + escaparHtml(textoDoSelo(app)) + "</span>" +
        '<span class="cartao-corpo"><span class="cartao-nome">' + escaparHtml(app.nome) + "</span>" +
        '<span class="cartao-frase">' + escaparHtml(app.frase) + "</span></span></button>";
    }).join("");
  }
  el("gradeLista").addEventListener("click", function (evento) {
    var cartao = evento.target.closest(".cartao[data-app-id]");
    if (cartao) abrirDescricao(cartao.getAttribute("data-app-id"), cartao);
  });

  /* ---------- narração com legenda palavra a palavra ---------- */

  var legendaEl = el("legenda");
  var botaoPlayPause = el("narracaoPlayPause");
  var narracao = {
    app: null, palavras: [], deslocamentos: [], spans: [],
    duracaoMs: 0, acumuladoMs: 0, segmentoInicio: 0,
    tocando: false, pausada: false, terminou: false,
    timerLegenda: null, fala: null, audio: null, usandoAudio: false
  };

  function escolherVoz() {
    if (!("speechSynthesis" in window)) return null;
    var vozes = window.speechSynthesis.getVoices() || [];
    var pt = vozes.filter(function (v) { return /^pt[-_]/i.test(v.lang || ""); });
    var candidatas = pt.length ? pt : vozes;
    var masculinas = ["daniel", "felipe", "ricardo", "antonio", "antônio", "joao", "joão",
      "carlos", "paulo", "male", "masculin"];
    var femininas = ["maria", "francisca", "luciana", "fernanda", "camila", "vitoria",
      "vitória", "female", "feminin", "google português"];
    function pontos(voz) {
      var nome = (voz.name || "").toLowerCase();
      var p = 0;
      if (/^pt[-_]br/i.test(voz.lang || "")) p += 4;
      masculinas.forEach(function (m) { if (nome.indexOf(m) >= 0) p += 3; });
      femininas.forEach(function (f) { if (nome.indexOf(f) >= 0) p -= 2; });
      if (voz.default) p += 1;
      return p;
    }
    candidatas.sort(function (a, b) { return pontos(b) - pontos(a); });
    return candidatas[0] || null;
  }
  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = function () { /* vozes prontas p/ próxima fala */ };
  }

  function prepararLegenda(roteiro) {
    narracao.palavras = palavrasDe(roteiro);
    narracao.deslocamentos = [];
    var pos = 0;
    narracao.palavras.forEach(function (palavra) {
      var idx = roteiro.indexOf(palavra, pos);
      narracao.deslocamentos.push(idx < 0 ? pos : idx);
      pos = (idx < 0 ? pos : idx) + palavra.length;
    });
    legendaEl.innerHTML = narracao.palavras.map(function (palavra) {
      return '<span class="palavra">' + escaparHtml(palavra) + "</span>";
    }).join(" ");
    narracao.spans = Array.prototype.slice.call(legendaEl.querySelectorAll(".palavra"));
    narracao.duracaoMs = duracaoNarracaoMs(roteiro);
  }

  function pintarLegenda(indiceAtual) {
    narracao.spans.forEach(function (span, i) {
      span.classList.toggle("lida", i < indiceAtual);
      span.classList.toggle("atual", i === indiceAtual);
    });
  }

  function tempoNarracaoMs() {
    return narracao.acumuladoMs +
      (narracao.tocando && !narracao.pausada ? Date.now() - narracao.segmentoInicio : 0);
  }

  function tiqueLegenda() {
    /* Com áudio gravado, o relógio da legenda é o próprio áudio. */
    if (narracao.usandoAudio && narracao.audio && narracao.audio.duration) {
      narracao.duracaoMs = narracao.audio.duration * 1000;
      narracao.acumuladoMs = narracao.audio.currentTime * 1000;
      narracao.segmentoInicio = Date.now();
    }
    var t = tempoNarracaoMs();
    var total = narracao.palavras.length;
    var indice = Math.min(total - 1, Math.floor((t / narracao.duracaoMs) * total));
    if (t >= narracao.duracaoMs && !narracao.usandoAudio && !("speechSynthesis" in window)) {
      finalizarNarracao();
      return;
    }
    pintarLegenda(Math.max(0, indice));
  }

  function atualizarBotaoNarracao() {
    var tocando = narracao.tocando && !narracao.pausada;
    botaoPlayPause.querySelector(".icone-pause").hidden = !tocando;
    botaoPlayPause.querySelector(".icone-play").hidden = tocando;
    botaoPlayPause.setAttribute("aria-label",
      tocando ? "Pausar narração" : (narracao.pausada ? "Continuar narração" : "Ouvir narração"));
  }

  function iniciarNarracao(app) {
    pararNarracao();
    narracao.app = app;
    prepararLegenda(app.roteiro);
    narracao.acumuladoMs = 0;
    narracao.segmentoInicio = Date.now();
    narracao.tocando = true;
    narracao.pausada = false;
    narracao.terminou = false;
    pintarLegenda(0);
    el("narracaoAviso").hidden = true;

    /* Narração gravada (voz natural) em audio/<id>.mp3; a voz do
       navegador fica só como reserva se o áudio não carregar. */
    narracao.usandoAudio = false;
    try {
      var audio = new Audio("audio/" + app.id + ".mp3");
      audio.preload = "auto";
      narracao.audio = audio;
      audio.onended = function () {
        if (narracao.audio === audio) finalizarNarracao();
      };
      audio.onerror = function () {
        if (narracao.audio === audio && narracao.tocando && !narracao.pausada) {
          narracao.usandoAudio = false;
          falarComVozDoNavegador(app);
        }
      };
      var promessa = audio.play();
      if (promessa && promessa.then) {
        promessa.then(function () {
          if (narracao.audio === audio) narracao.usandoAudio = true;
        }).catch(function () {
          if (narracao.audio === audio && narracao.tocando && !narracao.pausada) {
            narracao.usandoAudio = false;
            falarComVozDoNavegador(app);
          }
        });
      } else {
        narracao.usandoAudio = true;
      }
    } catch (erro) {
      falarComVozDoNavegador(app);
    }

    narracao.timerLegenda = setInterval(tiqueLegenda, 60);
    atualizarBotaoNarracao();
    if (typeof ocioso !== "undefined" && ocioso) ocioso.parar();
  }

  function falarComVozDoNavegador(app) {
    if ("speechSynthesis" in window) {
      var fala = new SpeechSynthesisUtterance(app.roteiro);
      fala.lang = "pt-BR";
      fala.rate = 1.0;   /* roteiro de ~38 palavras ≈ 15s nesta taxa */
      fala.pitch = 0.95;
      var voz = escolherVoz();
      if (voz) fala.voice = voz;
      fala.onboundary = function (evento) {
        if (typeof evento.charIndex !== "number") return;
        var indice = 0;
        narracao.deslocamentos.forEach(function (desloc, i) {
          if (desloc <= evento.charIndex) indice = i;
        });
        /* Sincroniza o relógio da legenda com a fala real. */
        narracao.acumuladoMs = (indice / narracao.palavras.length) * narracao.duracaoMs;
        narracao.segmentoInicio = Date.now();
        pintarLegenda(indice);
      };
      fala.onend = function () { if (narracao.fala === fala) finalizarNarracao(); };
      fala.onerror = function (evento) {
        if (evento.error === "canceled" || evento.error === "interrupted") return;
        mostrarAvisoNarracao("A voz não pôde ser reproduzida neste aparelho; acompanhe pela legenda.");
      };
      narracao.fala = fala;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(fala);
    } else {
      mostrarAvisoNarracao("Este navegador não tem voz de narração; acompanhe pela legenda.");
    }
  }

  function mostrarAvisoNarracao(texto) {
    var aviso = el("narracaoAviso");
    aviso.textContent = texto;
    aviso.hidden = false;
  }

  function pausarNarracao() {
    if (!narracao.tocando || narracao.pausada) return;
    narracao.acumuladoMs = tempoNarracaoMs();
    narracao.pausada = true;
    if (narracao.audio) narracao.audio.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.pause();
    if (typeof ocioso !== "undefined" && ocioso && appAberto) ocioso.iniciar();
    atualizarBotaoNarracao();
  }
  function continuarNarracao() {
    if (!narracao.tocando || !narracao.pausada) return;
    narracao.segmentoInicio = Date.now();
    narracao.pausada = false;
    if (narracao.usandoAudio && narracao.audio) narracao.audio.play();
    else if ("speechSynthesis" in window) window.speechSynthesis.resume();
    if (typeof ocioso !== "undefined" && ocioso) ocioso.parar();
    atualizarBotaoNarracao();
  }
  function finalizarNarracao() {
    narracao.tocando = false;
    narracao.pausada = false;
    narracao.terminou = true;
    if (narracao.timerLegenda) { clearInterval(narracao.timerLegenda); narracao.timerLegenda = null; }
    narracao.spans.forEach(function (span) {
      span.classList.add("lida"); span.classList.remove("atual");
    });
    /* Narração terminou: volta a contar os 7s sem interação. */
    if (typeof ocioso !== "undefined" && ocioso && appAberto) ocioso.iniciar();
    atualizarBotaoNarracao();
  }
  function pararNarracao() {
    if (narracao.audio) {
      narracao.audio.pause();
      narracao.audio.removeAttribute("src");
      narracao.audio = null;
    }
    narracao.usandoAudio = false;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    narracao.fala = null;
    narracao.tocando = false;
    narracao.pausada = false;
    if (narracao.timerLegenda) { clearInterval(narracao.timerLegenda); narracao.timerLegenda = null; }
    atualizarBotaoNarracao();
  }

  botaoPlayPause.addEventListener("click", function () {
    if (narracao.tocando && !narracao.pausada) pausarNarracao();
    else if (narracao.pausada) continuarNarracao();
    else if (narracao.app) iniciarNarracao(narracao.app);
  });
  el("narracaoRepetir").addEventListener("click", function () {
    if (narracao.app) iniciarNarracao(narracao.app);
  });

  /* ---------- tela de descrição + fechamento em 7s sem interação ---------- */

  var veuDescricao = el("veuDescricao");
  var descricaoEl = el("descricao");
  var appAberto = null;
  var elementoAnterior = null;
  var timerBarraTempo = null;

  var ocioso = new TemporizadorOcioso(LIMITE_OCIOSO_MS, function () {
    fecharDescricao();
  });

  function atualizarBarraTempo() {
    var fracao = ocioso.ativo() ? ocioso.restanteMs() / LIMITE_OCIOSO_MS : 0;
    el("descricaoTempoBarra").style.transform = "scaleX(" + fracao + ")";
  }
  function registrarInteracao() {
    if (!appAberto) return;
    /* Durante a narração, interação não arma o fechamento automático. */
    if (narracao.tocando && !narracao.pausada) return;
    ocioso.reiniciar();
    atualizarBarraTempo();
  }

  function abrirDescricao(appId, origem) {
    pausarMar(); /* silêncio p/ ler e ouvir a narração */
    var app = apps.find(function (a) { return a.id === appId; });
    if (!app) return;
    appAberto = app;
    elementoAnterior = origem || document.activeElement;
    descricaoEl.style.setProperty("--cor", app.cor);
    var foto = el("descricaoFoto");
    foto.src = app.thumb;
    foto.alt = app.thumbAlt;
    var selo = el("descricaoSelo");
    selo.className = classeDoSelo(app);
    selo.textContent = textoDoSelo(app);
    el("descricaoNome").textContent = app.nome;
    el("descricaoFrase").textContent = app.frase;
    el("descricaoTexto").textContent = app.descricao;
    var apk = el("descricaoApk");
    if (app.apk) {
      apk.href = app.apk;
      apk.setAttribute("download", app.apk.split("/").pop());
    } else {
      apk.removeAttribute("href");
      apk.removeAttribute("download");
    }
    el("descricaoApkTexto").textContent = app.apk
      ? "Baixar aplicativo (Android)" + (ehPago(app) ? " · " + formatarPreco(app.preco) : "")
      : "Aplicativo em breve · lista de espera";
    var web = el("descricaoWeb");
    web.href = app.web || "#";
    web.hidden = !app.web;
    el("descricaoRolagem").scrollTop = 0;
    prepararAreaPix(app);

    veuDescricao.hidden = false;
    document.body.style.overflow = "hidden";
    pausar("descricao");
    el("descricaoFechar").focus();

    /* O clique/toque no banner é o gesto que libera a voz no navegador. */
    iniciarNarracao(app);

    /* Enquanto a narração toca, a descrição não fecha por ociosidade. */
    if (!narracao.tocando) ocioso.iniciar();
    atualizarBarraTempo();
    if (timerBarraTempo) clearInterval(timerBarraTempo);
    timerBarraTempo = setInterval(atualizarBarraTempo, 50);
  }

  function fecharDescricao() {
    if (!appAberto) return;
    appAberto = null;
    ocioso.parar();
    if (timerBarraTempo) { clearInterval(timerBarraTempo); timerBarraTempo = null; }
    pararNarracao();
    veuDescricao.hidden = true;
    document.body.style.overflow = "";
    retomar("descricao");   /* carrossel continua de onde parou */
    if (procurarCena) setTimeout(procurarCena, 350);
    retomarMar();
    if (elementoAnterior && elementoAnterior.focus) elementoAnterior.focus();
  }

  el("descricaoFechar").addEventListener("click", fecharDescricao);
  veuDescricao.addEventListener("click", function (evento) {
    if (evento.target === veuDescricao) fecharDescricao();
  });

  /* Qualquer interação reinicia os 7 segundos. */
  ["pointerdown", "touchstart", "wheel", "keydown"].forEach(function (tipo) {
    veuDescricao.addEventListener(tipo, registrarInteracao, { passive: true });
  });
  el("descricaoRolagem").addEventListener("scroll", registrarInteracao, { passive: true });
  var ultimoMovimento = 0;
  veuDescricao.addEventListener("pointermove", function () {
    var agora = Date.now();
    if (agora - ultimoMovimento > 300) { ultimoMovimento = agora; registrarInteracao(); }
  }, { passive: true });

  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") {
      if (appAberto) fecharDescricao();
      else if (!el("veuAdmin").hidden) fecharAdmin();
    }
  });

  /* ---------- Pix (BR Code estático, padrão EMV do Banco Central) ---------- */

  function normalizarTextoPix(texto, maximo) {
    var limpo = String(texto || "")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toUpperCase().replace(/[^A-Z0-9 ]/g, "").replace(/\s+/g, " ").trim();
    return limpo.slice(0, maximo).trim();
  }

  function crc16Pix(texto) {
    var crc = 0xffff;
    for (var i = 0; i < texto.length; i++) {
      crc ^= texto.charCodeAt(i) << 8;
      for (var b = 0; b < 8; b++) {
        crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
        crc &= 0xffff;
      }
    }
    return ("0000" + crc.toString(16).toUpperCase()).slice(-4);
  }

  function campoEMV(id, valor) {
    var tamanho = ("00" + valor.length).slice(-2);
    return id + tamanho + valor;
  }

  /* Monta o payload "copia e cola". txid identifica a aplicação. */
  function montarPayloadPix(opcoes) {
    var chave = String(opcoes.chave || "").trim();
    var valor = Number(opcoes.valor) || 0;
    var nome = normalizarTextoPix(opcoes.nome || "RECEBEDOR", 25) || "RECEBEDOR";
    var cidade = normalizarTextoPix(opcoes.cidade || "BRASIL", 15) || "BRASIL";
    var txid = String(opcoes.txid || "***").replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***";
    var conta = campoEMV("00", "br.gov.bcb.pix") + campoEMV("01", chave);
    var payload =
      campoEMV("00", "01") +
      campoEMV("26", conta) +
      campoEMV("52", "0000") +
      campoEMV("53", "986") +
      (valor > 0 ? campoEMV("54", valor.toFixed(2)) : "") +
      campoEMV("58", "BR") +
      campoEMV("59", nome) +
      campoEMV("60", cidade) +
      campoEMV("62", campoEMV("05", txid)) +
      "6304";
    return payload + crc16Pix(payload);
  }

  var payloadPixAtual = "";

  function atualizarBloqueioApk(app) {
    var apk = el("descricaoApk");
    var bloqueado = !app.apk || (ehPago(app) && !appDesbloqueado(app.id));
    apk.classList.toggle("bloqueado", bloqueado);
    apk.setAttribute("aria-disabled", bloqueado ? "true" : "false");
    if (!app.apk) {
      el("descricaoApkTexto").textContent =
        "Aplicativo em breve · lista de espera" +
        (ehPago(app) ? " · " + formatarPreco(app.preco) : "");
    } else if (bloqueado) {
      el("descricaoApkTexto").textContent =
        "Download após pagamento · " + formatarPreco(app.preco);
    } else {
      el("descricaoApkTexto").textContent =
        "Baixar aplicativo (Android)" + (ehPago(app) ? " · " + formatarPreco(app.preco) : "");
    }
    return bloqueado;
  }

  el("descricaoApk").addEventListener("click", function (evento) {
    if (appAberto && !appAberto.apk) {
      evento.preventDefault();
      registrarInteracao();
    } else if (appAberto && ehPago(appAberto) && !appDesbloqueado(appAberto.id)) {
      evento.preventDefault();
      registrarInteracao();
      var aviso = el("pixAviso");
      aviso.textContent = "Pague com Pix e digite a contrassenha abaixo para liberar o download.";
      aviso.className = "pix-aviso";
      el("pixArea").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  function prepararAreaPix(app) {
    var area = el("pixArea");
    payloadPixAtual = "";
    el("pixCopiado").textContent = "";
    el("pixContrassenha").value = "";
    var aviso = el("pixAviso");
    aviso.textContent = "";
    aviso.className = "pix-aviso";

    if (!app.apk) {               /* em breve: sem download, sem cobrança ainda */
      area.hidden = true;
      atualizarBloqueioApk(app);
      return;
    }
    if (!ehPago(app)) {           /* grátis: download direto, sem QR */
      area.hidden = true;
      atualizarBloqueioApk(app);
      return;
    }
    area.hidden = false;
    var bloqueado = atualizarBloqueioApk(app);
    var config = carregarConfigPix();
    var caixaQr = el("pixQrCaixa");

    if (!bloqueado) {
      el("pixTexto").textContent = "Download liberado neste aparelho. Obrigado pela confiança!";
      caixaQr.hidden = true;
      return;
    }
    if (!config.pixChave) {
      el("pixTitulo").textContent = "Pagamento em configuração";
      el("pixTexto").textContent =
        "Este aplicativo custa " + formatarPreco(app.preco) +
        ", mas o pagamento Pix ainda está sendo configurado. Volte em breve ou abra na web.";
      caixaQr.hidden = true;
    } else {
      el("pixTitulo").textContent = "Pagar com Pix";
      el("pixTexto").textContent =
        "Aponte a câmera do aplicativo do seu banco para o QR Code ou use o código copia e cola. " +
        "O valor já vem preenchido e o pagamento identifica o " + app.nome + ".";
      payloadPixAtual = montarPayloadPix({
        chave: config.pixChave,
        valor: app.preco,
        nome: config.pixNome,
        cidade: config.pixCidade,
        txid: app.id.replace(/-/g, "").toUpperCase()
      });
      caixaQr.hidden = false;
      el("pixValor").textContent = formatarPreco(app.preco);
      try {
        desenharQrSvg(el("pixQr"), payloadPixAtual);
        el("pixQr").hidden = false;
      } catch (e) {
        caixaQr.hidden = true;
        el("pixTexto").textContent =
          "Não foi possível desenhar o QR Code neste aparelho; use o botão de copiar o código Pix.";
        caixaQr.hidden = false;
        el("pixQr").hidden = true;
      }
    }
    if (!app.contrassenha) {
      aviso.textContent =
        "A liberação por contrassenha ainda não foi configurada para este aplicativo; o download pago fica bloqueado por enquanto.";
      el("pixContrassenha").disabled = true;
      el("pixLiberar").disabled = true;
    } else {
      el("pixContrassenha").disabled = false;
      el("pixLiberar").disabled = false;
    }
  }

  el("pixCopiar").addEventListener("click", function () {
    registrarInteracao();
    if (!payloadPixAtual) return;
    function pronto() { el("pixCopiado").textContent = "Código Pix copiado. Cole no aplicativo do seu banco."; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payloadPixAtual).then(pronto, function () {
        copiarManual(payloadPixAtual); pronto();
      });
    } else {
      copiarManual(payloadPixAtual); pronto();
    }
  });
  function copiarManual(texto) {
    var campo = document.createElement("textarea");
    campo.value = texto;
    campo.style.position = "fixed"; campo.style.opacity = "0";
    document.body.appendChild(campo);
    campo.select();
    try { document.execCommand("copy"); } catch (e) { /* usuário copia do QR */ }
    document.body.removeChild(campo);
  }

  function tentarLiberar() {
    registrarInteracao();
    if (!appAberto || !ehPago(appAberto)) return;
    var aviso = el("pixAviso");
    var digitada = el("pixContrassenha").value.trim().toUpperCase();
    var esperada = String(appAberto.contrassenha || "").trim().toUpperCase();
    if (!esperada) {
      aviso.textContent = "Contrassenha ainda não configurada para este aplicativo.";
      aviso.className = "pix-aviso";
      return;
    }
    if (digitada && digitada === esperada) {
      marcarDesbloqueado(appAberto.id);
      aviso.textContent = "Contrassenha aceita: download liberado. Toque em Baixar aplicativo.";
      aviso.className = "pix-aviso ok";
      atualizarBloqueioApk(appAberto);
    } else {
      aviso.textContent = "Contrassenha não confere. Confira o que você recebeu e tente de novo.";
      aviso.className = "pix-aviso";
    }
  }
  el("pixLiberar").addEventListener("click", tentarLiberar);
  el("pixContrassenha").addEventListener("keydown", function (evento) {
    if (evento.key === "Enter") tentarLiberar();
  });

  function desenharQrSvg(destino, texto) {
    var qr = window.QRCodeLocal.gerarMatriz(texto);
    var margem = 4, total = qr.tamanho + margem * 2, caminho = "";
    for (var l = 0; l < qr.tamanho; l++) {
      for (var c = 0; c < qr.tamanho; c++) {
        if (qr.modulos[l][c]) caminho += "M" + (c + margem) + " " + (l + margem) + "h1v1h-1z";
      }
    }
    destino.innerHTML = '<svg viewBox="0 0 ' + total + " " + total + '" width="264" height="264" ' +
      'shape-rendering="crispEdges" aria-hidden="true">' +
      '<rect width="' + total + '" height="' + total + '" fill="#ffffff"/>' +
      '<path d="' + caminho + '" fill="#0a1512"/></svg>';
  }


  /* ---------- Firebase: link mágico + estado para todos ---------- */
  var CHAVE_SESSAO = "farol-sessao-magica";
  function sessaoMagica() {
    try {
      var s = JSON.parse(window.localStorage.getItem(CHAVE_SESSAO) || "null");
      if (s && s.idToken && s.expira > Date.now()) return s;
    } catch (e) { /* sem sessão */ }
    return null;
  }
  function urlEstado() {
    return "https://firestore.googleapis.com/v1/projects/" + config.firebaseProjectId +
      "/databases/(default)/documents/farol/estado";
  }
  function carregarEstadoRemoto() {
    if (!config.firebaseProjectId || !window.fetch) return;
    fetch(urlEstado()).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (doc) {
        var bruto = doc && doc.fields && doc.fields.dados && doc.fields.dados.stringValue;
        if (!bruto) return;
        var estado = JSON.parse(bruto);
        if (estado.overrides) window.localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estado.overrides));
        if (estado.pix) window.localStorage.setItem(CHAVE_CONFIG, JSON.stringify(estado.pix));
        apps = carregarApps(); montarCarrossel(null); montarGrade();
      }).catch(function () { /* offline: vale o padrão/local */ });
  }
  function salvarEstadoRemoto(overrides, pix) {
    var sessao = sessaoMagica();
    if (!sessao) return Promise.resolve(false);
    return fetch(urlEstado(), {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + sessao.idToken },
      body: JSON.stringify({ fields: { dados: { stringValue: JSON.stringify({ overrides: overrides, pix: pix }) } } })
    }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }
  function enviarLinkMagico() {
    var aviso = el("magicoAviso");
    aviso.textContent = "Enviando o link para " + config.adminEmail + "…";
    fetch("https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=" + config.firebaseApiKey, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestType: "EMAIL_SIGNIN", email: config.adminEmail,
        continueUrl: window.location.origin + "/?admin=1", canHandleCodeInApp: true })
    }).then(function (r) { return r.json(); }).then(function (dados) {
      aviso.textContent = dados && dados.email
        ? "Link enviado! Abra seu e-mail e toque no link para entrar direto na Administração."
        : "Não consegui enviar agora. Tente de novo em instantes.";
    }).catch(function () { aviso.textContent = "Não consegui enviar agora. Confira a conexão e tente de novo."; });
  }
  function concluirLinkMagico() {
    var params = new URLSearchParams(window.location.search);
    var codigo = params.get("oobCode");
    if (!codigo || params.get("mode") !== "signIn") return;
    fetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithEmailLink?key=" + config.firebaseApiKey, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: config.adminEmail, oobCode: codigo })
    }).then(function (r) { return r.json(); }).then(function (dados) {
      window.history.replaceState({}, "", window.location.pathname);
      if (dados && dados.idToken && (dados.email || "").toLowerCase() === config.adminEmail.toLowerCase()) {
        window.localStorage.setItem(CHAVE_SESSAO, JSON.stringify({
          idToken: dados.idToken, email: dados.email,
          expira: Date.now() + (parseInt(dados.expiresIn, 10) || 3600) * 1000
        }));
        adminLiberado = true;
        abrirAdmin();
        el("adminLogin").hidden = true;
        mostrarPainel("Você entrou pelo link mágico (" + dados.email + "). Salvar publica para todo visitante.");
      }
    }).catch(function () { /* link vencido: entra pelo Google ou pede outro */ });
  }

  /* ---------- administração ---------- */

  var veuAdmin = el("veuAdmin");
  var adminLiberado = false;
  var gisCarregado = false;

  function abrirAdmin() {
    veuAdmin.hidden = false;
    document.body.style.overflow = "hidden";
    pausar("admin");
    el("adminFechar").focus();
    var config = window.HUB_CONFIG || {};
    if (!config.googleClientId) {
      el("adminLogin").hidden = false;
      el("botaoGoogle").innerHTML = "";
      var aviso = el("adminAvisoLogin");
      aviso.hidden = false;
      aviso.innerHTML = "<strong>Login Google ainda não ativado — modo demonstração local.</strong> " +
        "O painel abaixo está liberado neste aparelho. Para ativar o login com a sua conta Gmail, " +
        "siga o passo a passo no arquivo <code>config.js</code> (criar o ID do cliente OAuth e colar aqui).";
      mostrarPainel("Modo demonstração local (sem login).");
    } else if (!adminLiberado) {
      el("adminLogin").hidden = false;
      el("adminPainel").hidden = true;
      el("adminAvisoLogin").hidden = true;
      carregarGoogleIdentity(config);
    } else {
      el("adminLogin").hidden = true;
      mostrarPainel(el("adminQuem").textContent);
    }
  }
  function fecharAdmin() {
    veuAdmin.hidden = true;
    document.body.style.overflow = "";
    retomar("admin");
    el("abrirAdmin").focus();
  }
  el("abrirAdmin").addEventListener("click", abrirAdmin);
  el("botaoMagico").addEventListener("click", enviarLinkMagico);
  /* Porta oculta do farol: dois cliques (ou dois toques) abrem a administração. */
  var ultimoToquePorta = 0;
  el("portaFarol").addEventListener("dblclick", abrirAdmin);
  el("portaFarol").addEventListener("touchend", function (evento) {
    var agora = Date.now();
    if (agora - ultimoToquePorta < 450) { evento.preventDefault(); abrirAdmin(); }
    ultimoToquePorta = agora;
  });
  el("adminFechar").addEventListener("click", fecharAdmin);
  veuAdmin.addEventListener("click", function (evento) {
    if (evento.target === veuAdmin) fecharAdmin();
  });

  function carregarGoogleIdentity(config) {
    function inicializar() {
      window.google.accounts.id.initialize({
        client_id: config.googleClientId,
        callback: function (resposta) { tratarLoginGoogle(resposta, config); }
      });
      window.google.accounts.id.renderButton(el("botaoGoogle"), {
        theme: "filled_black", size: "large", text: "signin_with", locale: "pt-BR"
      });
    }
    if (gisCarregado && window.google) { inicializar(); return; }
    var script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = function () { gisCarregado = true; inicializar(); };
    script.onerror = function () {
      var aviso = el("adminAvisoLogin");
      aviso.hidden = false;
      aviso.textContent = "Não foi possível carregar o login do Google (sem internet?). Tente de novo.";
    };
    document.head.appendChild(script);
  }

  function tratarLoginGoogle(resposta, config) {
    var email = "";
    try {
      var payload = resposta.credential.split(".")[1]
        .replace(/-/g, "+").replace(/_/g, "/");
      email = JSON.parse(decodeURIComponent(escape(window.atob(payload)))).email || "";
    } catch (e) { email = ""; }
    var autorizado = (config.adminEmail || "").trim().toLowerCase();
    if (autorizado && email.toLowerCase() !== autorizado) {
      var aviso = el("adminAvisoLogin");
      aviso.hidden = false;
      aviso.textContent = "A conta " + (email || "usada") +
        " não é a conta administradora deste Hub. Entre com a conta autorizada.";
      return;
    }
    adminLiberado = true;
    el("adminLogin").hidden = true;
    mostrarPainel("Administrando como " + (email || "conta Google autorizada") + ".");
  }

  function mostrarPainel(quem) {
    el("adminPainel").hidden = false;
    el("adminQuem").textContent = quem;
    el("adminSalvo").textContent = "";
    renderizarPainel();
  }

  function renderizarPainel() {
    var configPix = carregarConfigPix();
    var html =
      '<section class="admin-pix" aria-label="Pagamento Pix">' +
      "<h3>Pagamento Pix</h3>" +
      "<p>Cadastre a chave Pix (a aleatória do aplicativo do banco é a recomendada: não expõe CPF, e-mail nem telefone). " +
      "Com a chave salva, todo aplicativo com preço maior que zero passa a mostrar o QR Code com o valor dele, gerado na hora neste navegador.</p>" +
      '<label class="admin-campo">Chave Pix' +
      '<input type="text" id="adminPixChave" value="' + escaparHtml(configPix.pixChave) + '" placeholder="Cole a chave aleatória do banco" autocomplete="off"></label>' +
      '<div class="admin-linha">' +
      '<label class="admin-campo">Nome do recebedor' +
      '<input type="text" id="adminPixNome" value="' + escaparHtml(configPix.pixNome) + '" placeholder="Como aparece no banco" autocomplete="off">' +
      '<span class="ajuda">Até 25 letras; acentos são removidos no QR.</span></label>' +
      '<label class="admin-campo">Cidade do recebedor' +
      '<input type="text" id="adminPixCidade" value="' + escaparHtml(configPix.pixCidade) + '" placeholder="Ex.: São Paulo" autocomplete="off">' +
      '<span class="ajuda">Até 15 letras no QR.</span></label>' +
      "</div></section>";

    html += apps.map(function (app) {
      var croche = app.id === "cia-do-croche";
      return '<section class="admin-app" data-admin-id="' + escaparHtml(app.id) + '">' +
        '<div class="admin-app-topo"><img src="' + escaparHtml(app.thumb) + '" alt="">' +
        "<div><h3>" + escaparHtml(app.nome) + "</h3>" +
        '<p class="admin-app-links">Web: <a href="' + escaparHtml(app.web) + '" target="_blank" rel="noopener">' + escaparHtml(app.web) + "</a><br>" +
        "APK: " + escaparHtml(app.apk) + "</p></div></div>" +
        '<label class="admin-campo">Frase de efeito' +
        '<input type="text" data-campo="frase" value="' + escaparHtml(app.frase) + '"></label>' +
        '<label class="admin-campo">Descrição' +
        '<textarea data-campo="descricao">' + escaparHtml(app.descricao) + "</textarea></label>" +
        '<div class="admin-linha">' +
        '<label class="admin-campo">Selo' +
        '<select data-campo="selo">' +
        ["Grátis", "Pago", "Em breve"].map(function (opcao) {
          return '<option value="' + opcao + '"' + (app.selo === opcao ? " selected" : "") + ">" + opcao + "</option>";
        }).join("") + "</select>" +
        '<span class="ajuda">Preço maior que zero mostra o valor no lugar do selo.</span></label>' +
        '<label class="admin-campo">Preço (R$)' +
        '<input type="number" data-campo="preco" min="0" step="0.01" inputmode="decimal" value="' +
          (Number(app.preco) || 0).toFixed(2) + '"' + (croche ? " disabled" : "") + ">" +
        '<span class="ajuda">' + (croche
          ? "Cia do Croche nunca é cobrado: preço travado em zero."
          : "Zero = grátis, download direto. Maior que zero = QR Pix com este valor.") + "</span></label>" +
        "</div>" +
        '<label class="admin-campo">Contrassenha (libera o download pago)' +
        '<input type="text" data-campo="contrassenha" value="' + escaparHtml(app.contrassenha || "") + '"' +
          (croche ? " disabled" : "") + ' placeholder="Ex.: FAROL2026" autocomplete="off">' +
        '<span class="ajuda">Você envia esta palavra a quem pagou. Sem contrassenha, o download pago fica bloqueado.</span></label>' +
        '<label class="admin-ativo"><input type="checkbox" data-campo="ativo"' +
          (app.ativo ? " checked" : "") + "> Aparece no carrossel</label>" +
        "</section>";
    }).join("");

    el("adminLista").innerHTML = html;
  }

  el("adminSalvar").addEventListener("click", function () {
    var overrides = {};
    Array.prototype.forEach.call(
      el("adminLista").querySelectorAll("[data-admin-id]"),
      function (secao) {
        var id = secao.getAttribute("data-admin-id");
        function campo(nome) { return secao.querySelector('[data-campo="' + nome + '"]'); }
        var preco = Math.max(0, parseFloat(String(campo("preco").value).replace(",", ".")) || 0);
        if (id === "cia-do-croche") preco = 0;
        var selo = campo("selo").value;
        if (preco > 0) selo = "Pago";
        else if (selo === "Pago") selo = "Grátis";
        overrides[id] = {
          frase: campo("frase").value.trim(),
          descricao: campo("descricao").value.trim(),
          selo: selo,
          preco: Math.round(preco * 100) / 100,
          contrassenha: id === "cia-do-croche" ? "" : campo("contrassenha").value.trim(),
          ativo: campo("ativo").checked
        };
      });
    try {
      window.localStorage.setItem(CHAVE_STORAGE, JSON.stringify(overrides));
      window.localStorage.setItem(CHAVE_CONFIG, JSON.stringify({
        pixChave: el("adminPixChave").value.trim(),
        pixNome: el("adminPixNome").value.trim(),
        pixCidade: el("adminPixCidade").value.trim()
      }));
    } catch (e) { /* navegador sem storage: avisa abaixo */ }
    var appAtual = appsAtivos()[indiceReal()];
    apps = carregarApps();
    montarCarrossel(appAtual ? appAtual.id : null);
    montarGrade();
    renderizarPainel();
    el("adminSalvo").textContent = "Salvando…";
    salvarEstadoRemoto(overrides, {
      pixChave: el("adminPixChave").value.trim(),
      pixNome: el("adminPixNome").value.trim(),
      pixCidade: el("adminPixCidade").value.trim()
    }).then(function (publicou) {
      el("adminSalvo").textContent = publicou
        ? "Alterações publicadas para todo visitante. Confira o carrossel: preço novo já gera o QR com o valor."
        : "Alterações salvas só neste navegador. Para publicar para todos, entre pelo link mágico e salve de novo.";
    });
  });

  el("adminRestaurar").addEventListener("click", function () {
    try {
      window.localStorage.removeItem(CHAVE_STORAGE);
      window.localStorage.removeItem(CHAVE_CONFIG);
    } catch (e) { /* ignora */ }
    apps = carregarApps();
    montarCarrossel(null);
    montarGrade();
    renderizarPainel();
    el("adminSalvo").textContent = "Padrão restaurado (textos, preços e Pix do config.js).";
  });

  /* ---------- abertura: facho do farol varrendo os aplicativos ---------- */

  function iniciarAbertura() {
    var abertura = el("abertura");
    if (!abertura) return;
    var reduzido = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduzido) { abertura.remove(); return; }
    pausar("abertura");
    var figuras = Array.prototype.slice.call(
      abertura.querySelectorAll(".abertura-app"));
    var passo = 0;
    function iluminar() {
      figuras.forEach(function (figura, i) {
        figura.classList.toggle("iluminado", i === passo % figuras.length);
      });
      passo++;
    }
    iluminar();
    var timerLuz = setInterval(iluminar, 500); /* 6 apps em 3s, junto do facho */
    var encerrada = false;
    function encerrar() {
      if (encerrada) return;
      encerrada = true;
      clearInterval(timerLuz);
      abertura.classList.add("saindo");
      retomar("abertura");
      setTimeout(function () { abertura.remove(); }, 500);
    }
    el("aberturaPular").addEventListener("click", encerrar);
    setTimeout(encerrar, 3200);
  }

  /* ---------- cena: feixe procurando aplicações espalhadas ---------- */


  /* ---------- trilha ambiente: mar + mecanismo do farol ---------- */
  var marAudio = null, marLigado = false, audioCtx = null;
  function cliqueMecanico(quando, frequencia, volume, duracao) {
    var amostras = Math.floor(audioCtx.sampleRate * duracao);
    var buffer = audioCtx.createBuffer(1, amostras, audioCtx.sampleRate);
    var dados = buffer.getChannelData(0);
    for (var i = 0; i < amostras; i++) dados[i] = (Math.random() * 2 - 1) * (1 - i / amostras);
    var fonte = audioCtx.createBufferSource(); fonte.buffer = buffer;
    var filtro = audioCtx.createBiquadFilter();
    filtro.type = "bandpass"; filtro.frequency.value = frequencia; filtro.Q.value = 7;
    var ganho = audioCtx.createGain();
    ganho.gain.setValueAtTime(volume, quando);
    ganho.gain.exponentialRampToValueAtTime(0.001, quando + duracao);
    fonte.connect(filtro).connect(ganho).connect(audioCtx.destination);
    fonte.start(quando);
  }
  function mecanismoFarol() {
    if (!marLigado || !audioCtx) return;
    var t = audioCtx.currentTime + 0.02;
    /* Catraca de câmera antiga enquanto o feixe gira de uma solução a outra. */
    for (var i = 0; i < 9; i++) {
      cliqueMecanico(t + i * 0.105, 1500 + (i % 3) * 260, 0.16 - i * 0.008, 0.045);
    }
    /* Batida seca ao focalizar. */
    var foco = t + 1.02;
    cliqueMecanico(foco, 620, 0.34, 0.09);
    var osc = audioCtx.createOscillator(), ganho = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(190, foco);
    osc.frequency.exponentialRampToValueAtTime(82, foco + 0.13);
    ganho.gain.setValueAtTime(0.22, foco);
    ganho.gain.exponentialRampToValueAtTime(0.001, foco + 0.16);
    osc.connect(ganho).connect(audioCtx.destination);
    osc.start(foco); osc.stop(foco + 0.18);
  }
  function pausarMar() { if (marAudio && !marAudio.paused) marAudio.pause(); }
  function retomarMar() {
    if (marLigado && marAudio && el("veuDescricao").hidden) marAudio.play().catch(function () {});
  }
  function iniciarSom() {
    var botao = el("cenaSom");
    if (!botao) return;
    botao.addEventListener("click", function () {
      if (!marAudio) {
        marAudio = new Audio("audio/mar-ambiente.mp3");
        marAudio.loop = true; marAudio.volume = 0.5; marAudio.preload = "auto";
      }
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      marLigado = !marLigado;
      botao.setAttribute("aria-pressed", String(marLigado));
      botao.textContent = marLigado ? "Silenciar o mar" : "Ouvir o mar";
      if (marLigado) { audioCtx.resume(); retomarMar(); } else pausarMar();
    });
  }

  var procurarCena = null;
  function iniciarCena() {
    var cena = el("cena");
    var caixa = el("cenaApps");
    var feixe = el("cenaFeixe");
    var lampada = el("cenaLampada");
    if (!cena || !caixa || !feixe || !lampada) return;
    var ativos = apps.filter(function (a) { return a.ativo; });
    var botoes = [];
    var posicoes = [];
    function sortearPosicao() {
      for (var tentativa = 0; tentativa < 60; tentativa++) {
        var x = 36 + Math.random() * 56;   /* longe do farol, à direita */
        var y = 46 + Math.random() * 36; /* no fundo, sobre o mar */
        var longe = posicoes.every(function (p) {
          return Math.hypot(p.x - x, (p.y - y) * 1.5) > 15;
        });
        if (longe) return { x: x, y: y };
      }
      return { x: 40 + Math.random() * 50, y: 48 + Math.random() * 32 };
    }
    ativos.forEach(function (app) {
      var pos = sortearPosicao();
      posicoes.push(pos);
      var tamanho = Math.round(54 + Math.random() * 24);
      var botao = document.createElement("button");
      botao.type = "button";
      botao.className = "cena-app";
      botao.style.left = pos.x + "%";
      botao.style.top = pos.y + "%";
      botao.style.setProperty("--cor", app.cor);
      botao.setAttribute("aria-label", "Conhecer " + app.nome);
      botao.innerHTML = '<img src="' + app.thumb + '" alt="" width="' + tamanho +
        '" height="' + tamanho + '"><span>' + escaparHtml(app.nome) +
        "<small>" + escaparHtml(app.frase) + "</small></span>";
      botao.addEventListener("click", function () { abrirDescricao(app.id, botao); });
      caixa.appendChild(botao);
      botoes.push(botao);
    });
    var ultimo = -1;
    function procurar() {
      if (document.hidden || appAberto || !el("veuDescricao").hidden) return;
      var indice;
      do { indice = Math.floor(Math.random() * botoes.length); }
      while (botoes.length > 1 && indice === ultimo);
      ultimo = indice;
      var alvo = botoes[indice];
      botoes.forEach(function (b, i) { b.classList.toggle("encontrado", i === indice); });
      mirar(alvo);
      mecanismoFarol();
      /* Re-mira depois que a solução termina de se aproximar (crescer). */
      setTimeout(function () {
        if (alvo.classList.contains("encontrado") && !appAberto) mirar(alvo);
      }, 700);
    }
    function mirar(alvo) {
      var cenaRect = cena.getBoundingClientRect();
      var lampRect = lampada.getBoundingClientRect();
      var alvoRect = alvo.querySelector('img').getBoundingClientRect();
      var x1 = lampRect.left + lampRect.width / 2 - cenaRect.left;
      var y1 = lampRect.top + lampRect.height / 2 - cenaRect.top;
      var x2 = alvoRect.left + alvoRect.width / 2 - cenaRect.left;
      var y2 = alvoRect.top + alvoRect.height / 2 - cenaRect.top;
      var comprimento = Math.hypot(x2 - x1, y2 - y1);
      var angulo = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      feixe.style.left = x1 + "px";
      feixe.style.top = (y1 - 55) + "px";
      feixe.style.width = (comprimento + 70) + "px";
      feixe.style.transform = "rotate(" + angulo + "deg)";
    }
    procurarCena = procurar;
    procurar();
    setInterval(procurar, 3000);
    window.addEventListener("resize", procurar);
  }

  /* ---------- início ---------- */

  montarCarrossel(null);
  montarGrade();
  carregarEstadoRemoto();
  concluirLinkMagico();
  iniciarCena();
  iniciarSom();
})();
