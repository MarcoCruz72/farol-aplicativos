/* Gerador de QR Code local (sem serviço externo): modo byte, correção de
   erro nível M, versões 1 a 10 — suficiente para o payload Pix (BR Code).
   Implementação própria a partir da especificação ISO/IEC 18004.
   Expõe window.QRCodeLocal.gerarMatriz(texto) e .desenhar(canvas, texto). */
(function (global) {
  "use strict";

  /* Tabela nível M: [totalCodewords, ecPorBloco, [[blocos, dadosPorBloco], ...]] */
  var TABELA_M = [
    null,
    [26, 10, [[1, 16]]],
    [44, 16, [[1, 28]]],
    [70, 26, [[1, 44]]],
    [100, 18, [[2, 32]]],
    [134, 24, [[2, 43]]],
    [172, 16, [[4, 27]]],
    [196, 18, [[4, 31]]],
    [242, 22, [[2, 38], [2, 39]]],
    [292, 22, [[3, 36], [2, 37]]],
    [346, 26, [[4, 43], [1, 44]]]
  ];
  var CENTROS_ALINHAMENTO = [
    null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]
  ];
  var BITS_RESTO = [0, 0, 7, 7, 7, 7, 7, 0, 0, 0, 0];
  var INFO_VERSAO = { 7: 0x07c94, 8: 0x085bc, 9: 0x09a99, 10: 0x0a4d3 };

  /* GF(256) com polinômio primitivo x^8+x^4+x^3+x^2+1 */
  var EXP = new Array(512), LOG = new Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x; LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();
  function gfMul(a, b) { return (a && b) ? EXP[LOG[a] + LOG[b]] : 0; }

  function polinomioGerador(grau) {
    var poli = [1];
    for (var i = 0; i < grau; i++) {
      var novo = new Array(poli.length + 1).fill(0);
      for (var j = 0; j < poli.length; j++) {
        novo[j] ^= gfMul(poli[j], EXP[i]);
        novo[j + 1] ^= poli[j];
      }
      poli = novo;
    }
    return poli; /* coeficientes do menor para o maior grau */
  }

  function calcularEC(dados, qtdEC) {
    var gerador = polinomioGerador(qtdEC);
    var resto = new Array(qtdEC).fill(0);
    dados.forEach(function (byte) {
      var fator = byte ^ resto.shift();
      resto.push(0);
      for (var i = 0; i < qtdEC; i++) {
        resto[i] ^= gfMul(gerador[qtdEC - 1 - i], fator);
      }
    });
    return resto;
  }

  function bytesUtf8(texto) {
    var bytes = [];
    for (var i = 0; i < texto.length; i++) {
      var c = texto.codePointAt(i);
      if (c > 0xffff) i++;
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else if (c < 0x10000) bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      else bytes.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 0x3f), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return bytes;
  }

  function capacidadeDados(versao) {
    return TABELA_M[versao][2].reduce(function (soma, grupo) {
      return soma + grupo[0] * grupo[1];
    }, 0);
  }

  function escolherVersao(qtdBytes) {
    for (var v = 1; v <= 10; v++) {
      var bitsContagem = v <= 9 ? 8 : 16;
      if (4 + bitsContagem + qtdBytes * 8 <= capacidadeDados(v) * 8) return v;
    }
    throw new Error("Texto longo demais para QR nível M até a versão 10 (" + qtdBytes + " bytes).");
  }

  function montarCodewords(bytes, versao) {
    var capacidade = capacidadeDados(versao);
    var bits = [];
    function empurrar(valor, qtd) {
      for (var i = qtd - 1; i >= 0; i--) bits.push((valor >> i) & 1);
    }
    empurrar(0x4, 4);                              /* modo byte */
    empurrar(bytes.length, versao <= 9 ? 8 : 16);  /* contagem */
    bytes.forEach(function (b) { empurrar(b, 8); });
    var maxBits = capacidade * 8;
    empurrar(0, Math.min(4, maxBits - bits.length)); /* terminador */
    while (bits.length % 8) bits.push(0);
    var dados = [];
    for (var i = 0; i < bits.length; i += 8) {
      var byte = 0;
      for (var j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      dados.push(byte);
    }
    var preenchimento = [0xec, 0x11], p = 0;
    while (dados.length < capacidade) dados.push(preenchimento[p++ % 2]);

    /* Divide em blocos, calcula EC e intercala. */
    var ecPorBloco = TABELA_M[versao][1];
    var blocos = [], pos = 0;
    TABELA_M[versao][2].forEach(function (grupo) {
      for (var b = 0; b < grupo[0]; b++) {
        var blocoDados = dados.slice(pos, pos + grupo[1]);
        pos += grupo[1];
        blocos.push({ dados: blocoDados, ec: calcularEC(blocoDados, ecPorBloco) });
      }
    });
    var resultado = [];
    var maiorBloco = Math.max.apply(null, blocos.map(function (b) { return b.dados.length; }));
    for (var k = 0; k < maiorBloco; k++) {
      blocos.forEach(function (bloco) { if (k < bloco.dados.length) resultado.push(bloco.dados[k]); });
    }
    for (var e = 0; e < ecPorBloco; e++) {
      blocos.forEach(function (bloco) { resultado.push(bloco.ec[e]); });
    }
    return resultado;
  }

  function mascaraAplicavel(mascara, linha, coluna) {
    switch (mascara) {
      case 0: return (linha + coluna) % 2 === 0;
      case 1: return linha % 2 === 0;
      case 2: return coluna % 3 === 0;
      case 3: return (linha + coluna) % 3 === 0;
      case 4: return (Math.floor(linha / 2) + Math.floor(coluna / 3)) % 2 === 0;
      case 5: { var p = linha * coluna; return p % 2 + p % 3 === 0; }
      case 6: { var q = linha * coluna; return (q % 2 + q % 3) % 2 === 0; }
      case 7: return ((linha + coluna) % 2 + (linha * coluna) % 3) % 2 === 0;
    }
    return false;
  }

  function bitsFormato(mascara) {
    var dados = (0x0 << 3) | mascara; /* nível M = 00 */
    var resto = dados;
    for (var i = 0; i < 10; i++) resto = (resto << 1) ^ (((resto >> 9) & 1) * 0x537);
    return (((dados << 10) | resto) ^ 0x5412) & 0x7fff;
  }

  function construirMatriz(codewords, versao, mascara) {
    var tamanho = versao * 4 + 17;
    var modulos = [], reservado = [];
    for (var i = 0; i < tamanho; i++) {
      modulos.push(new Array(tamanho).fill(false));
      reservado.push(new Array(tamanho).fill(false));
    }
    function definir(linha, coluna, valor) {
      if (linha >= 0 && linha < tamanho && coluna >= 0 && coluna < tamanho) {
        modulos[linha][coluna] = !!valor;
        reservado[linha][coluna] = true;
      }
    }

    /* Padrões de localização + separadores */
    [[0, 0], [0, tamanho - 7], [tamanho - 7, 0]].forEach(function (canto) {
      for (var dl = -1; dl <= 7; dl++) {
        for (var dc = -1; dc <= 7; dc++) {
          var dentro = dl >= 0 && dl <= 6 && dc >= 0 && dc <= 6;
          var escuro = dentro && (dl === 0 || dl === 6 || dc === 0 || dc === 6 ||
            (dl >= 2 && dl <= 4 && dc >= 2 && dc <= 4));
          definir(canto[0] + dl, canto[1] + dc, escuro);
        }
      }
    });
    /* Temporização */
    for (var t = 8; t < tamanho - 8; t++) {
      definir(6, t, t % 2 === 0);
      definir(t, 6, t % 2 === 0);
    }
    /* Alinhamento */
    var centros = CENTROS_ALINHAMENTO[versao];
    centros.forEach(function (cl) {
      centros.forEach(function (cc) {
        if (reservado[cl][cc]) return; /* sobrepõe localização */
        for (var dl = -2; dl <= 2; dl++) {
          for (var dc = -2; dc <= 2; dc++) {
            definir(cl + dl, cc + dc,
              Math.max(Math.abs(dl), Math.abs(dc)) !== 1);
          }
        }
      });
    });
    /* Reserva formato + módulo escuro */
    for (var f = 0; f < 9; f++) {
      if (f !== 6) { reservado[8][f] = true; reservado[f][8] = true; }
    }
    for (var g = 0; g < 8; g++) {
      reservado[8][tamanho - 1 - g] = true;
      reservado[tamanho - 1 - g][8] = true;
    }
    definir(tamanho - 8, 8, true);
    /* Informação de versão */
    if (versao >= 7) {
      var info = INFO_VERSAO[versao];
      for (var v = 0; v < 18; v++) {
        var bit = ((info >> v) & 1) === 1;
        definir(Math.floor(v / 3), tamanho - 11 + (v % 3), bit);
        definir(tamanho - 11 + (v % 3), Math.floor(v / 3), bit);
      }
    }

    /* Dados em zigue-zague, da direita para a esquerda, subindo primeiro */
    var bits = [];
    codewords.forEach(function (byte) {
      for (var b = 7; b >= 0; b--) bits.push((byte >> b) & 1);
    });
    for (var r = 0; r < BITS_RESTO[versao]; r++) bits.push(0);
    var indiceBit = 0, subindo = true;
    for (var coluna = tamanho - 1; coluna > 0; coluna -= 2) {
      if (coluna === 6) coluna = 5;
      for (var passo = 0; passo < tamanho; passo++) {
        var linha = subindo ? tamanho - 1 - passo : passo;
        [coluna, coluna - 1].forEach(function (col) {
          if (!reservado[linha][col]) {
            var bit = indiceBit < bits.length ? bits[indiceBit++] : 0;
            if (mascaraAplicavel(mascara, linha, col)) bit ^= 1;
            modulos[linha][col] = bit === 1;
          }
        });
      }
      subindo = !subindo;
    }

    /* Formato (duas cópias) */
    var formato = bitsFormato(mascara);
    function bitFormato(i) { return ((formato >> i) & 1) === 1; }
    var posicoes1 = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
    posicoes1.forEach(function (pos, i) { modulos[pos[0]][pos[1]] = bitFormato(14 - i); });
    for (var s = 0; s < 7; s++) modulos[tamanho - 1 - s][8] = bitFormato(14 - s);
    for (var u = 0; u < 8; u++) modulos[8][tamanho - 8 + u] = bitFormato(7 - u);
    modulos[tamanho - 8][8] = true; /* módulo escuro */

    return modulos;
  }

  /* Penalidades para escolher a máscara (regras da especificação) */
  function penalidade(modulos) {
    var tamanho = modulos.length, total = 0, l, c, i;
    function sequencias(linha) {
      var pontos = 0, atual = linha[0], qtd = 1;
      for (var k = 1; k < linha.length; k++) {
        if (linha[k] === atual) qtd++;
        else {
          if (qtd >= 5) pontos += 3 + (qtd - 5);
          atual = linha[k]; qtd = 1;
        }
      }
      if (qtd >= 5) pontos += 3 + (qtd - 5);
      return pontos;
    }
    for (l = 0; l < tamanho; l++) {
      total += sequencias(modulos[l]);
      total += sequencias(modulos.map(function (linha) { return linha[l]; }));
    }
    for (l = 0; l < tamanho - 1; l++) {
      for (c = 0; c < tamanho - 1; c++) {
        var v = modulos[l][c];
        if (v === modulos[l][c + 1] && v === modulos[l + 1][c] && v === modulos[l + 1][c + 1]) total += 3;
      }
    }
    var padrao = [true, false, true, true, true, false, true, false, false, false, false];
    var padraoInv = padrao.slice().reverse();
    function contemPadrao(linha) {
      var pontos = 0;
      for (var k = 0; k + 11 <= linha.length; k++) {
        var casa1 = true, casa2 = true;
        for (var m = 0; m < 11; m++) {
          if (linha[k + m] !== padrao[m]) casa1 = false;
          if (linha[k + m] !== padraoInv[m]) casa2 = false;
        }
        if (casa1 || casa2) pontos += 40;
      }
      return pontos;
    }
    for (l = 0; l < tamanho; l++) {
      total += contemPadrao(modulos[l]);
      total += contemPadrao(modulos.map(function (linha) { return linha[l]; }));
    }
    var escuros = 0;
    modulos.forEach(function (linha) { linha.forEach(function (v) { if (v) escuros++; }); });
    var percentual = (escuros * 100) / (tamanho * tamanho);
    total += Math.floor(Math.abs(percentual - 50) / 5) * 10;
    return total;
  }

  function gerarMatriz(texto) {
    var bytes = bytesUtf8(String(texto));
    var versao = escolherVersao(bytes.length);
    var codewords = montarCodewords(bytes, versao);
    var melhor = null, melhorPenalidade = Infinity, melhorMascara = 0;
    for (var mascara = 0; mascara < 8; mascara++) {
      var matriz = construirMatriz(codewords, versao, mascara);
      var pontos = penalidade(matriz);
      if (pontos < melhorPenalidade) {
        melhorPenalidade = pontos; melhor = matriz; melhorMascara = mascara;
      }
    }
    return { versao: versao, mascara: melhorMascara, tamanho: melhor.length, modulos: melhor };
  }

  function desenhar(canvas, texto, tamanhoPx) {
    var qr = gerarMatriz(texto);
    var margem = 4;
    var totalModulos = qr.tamanho + margem * 2;
    var escala = Math.max(1, Math.floor((tamanhoPx || 264) / totalModulos));
    canvas.width = totalModulos * escala;
    canvas.height = totalModulos * escala;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#0a1512";
    for (var l = 0; l < qr.tamanho; l++) {
      for (var c = 0; c < qr.tamanho; c++) {
        if (qr.modulos[l][c]) {
          ctx.fillRect((c + margem) * escala, (l + margem) * escala, escala, escala);
        }
      }
    }
    return qr;
  }

  var api = { gerarMatriz: gerarMatriz, desenhar: desenhar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.QRCodeLocal = api;
})(typeof window !== "undefined" ? window : globalThis);
