/* =================================================================
   QUESTIONÁRIO - lógica da página (v1.5)
   Para mudar perguntas: conteudo.js. Para mudar sugestões: sugestoes.js.

   Organização deste arquivo:
     1. Armazenamento (localStorage, à prova de dados estragados)
     2. Utilitários de tela (h, áreas de texto, toast, efeitos)
     3. Regras (visibilidade por serviço, progresso)
     4. Campos (texto, número, escolha)
     5. Situações, sugestões, situações próprias e colar conversa
     6. Texto e envio pelo WhatsApp
     6b. Recuperar respostas a partir do texto já enviado
     7. Telas e navegação

   Segurança: nenhum texto digitado vira HTML. Tudo entra na tela por
   textContent/createTextNode (sem innerHTML), então não há XSS.
   ================================================================= */
(function () {
  "use strict";

  var Q = window.QUESTIONARIO;
  var SUG = window.SUGESTOES || {};
  var app = document.getElementById("app");
  var modoTeste = new URLSearchParams(location.search).get("teste") === "1";
  var CHAVE = "questionario:" + Q.chave + (modoTeste ? ":teste" : "");
  var semMovimento = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ================= 1. ARMAZENAMENTO ================= */
  var memoria = vazia();
  var armazenamentoOk = true;

  function vazia() { return { respostas: {}, atualizado: null }; }

  function normalizar(obj) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
    if (!obj.respostas || typeof obj.respostas !== "object" || Array.isArray(obj.respostas)) return null;
    return obj;
  }

  function carregar() {
    var bruto;
    try { bruto = localStorage.getItem(CHAVE); }
    catch (e) { armazenamentoOk = false; return; }
    if (!bruto) return;
    var lido = null;
    try { lido = normalizar(JSON.parse(bruto)); } catch (e) { lido = null; }
    if (lido) { memoria = lido; return; }
    // Dado estragado: guarda uma cópia e recomeça, sem travar a página
    try { localStorage.setItem(CHAVE + ":copia-estragada:" + Date.now(), bruto); } catch (e) { /* sem espaço: segue */ }
    memoria = vazia();
    faixa("Não consegui ler as respostas antigas deste celular. Guardei uma cópia e você pode continuar normalmente.");
  }

  var timerSalvar = null;
  function salvar() {
    memoria.atualizado = new Date().toISOString();
    clearTimeout(timerSalvar);
    timerSalvar = setTimeout(function () {
      try {
        localStorage.setItem(CHAVE, JSON.stringify(memoria));
        mostrarSalvo();
      } catch (e) {
        armazenamentoOk = false;
        faixa("Este navegador não está guardando as respostas. Responda um bloco por vez e envie ao terminar cada um.");
      }
      atualizarBarraTopo();
      verificarBlocoCompleto();
    }, 300);
  }

  function vazio(v) { return v === "" || v === null || v === undefined || (Array.isArray(v) && !v.length); }
  function getR(id) { return memoria.respostas[id]; }
  function setR(id, valor) {
    if (vazio(valor)) delete memoria.respostas[id];
    else memoria.respostas[id] = valor;
    salvar();
  }

  /* ================= 2. UTILITÁRIOS DE TELA ================= */
  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "class") el.className = v;
        else if (k === "text") el.textContent = v;
        else if (k.indexOf("on") === 0) el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? "" : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      var f = arguments[i];
      if (f === null || f === undefined || f === false) continue;
      if (Array.isArray(f)) f.forEach(function (x) { if (x) el.appendChild(x); });
      else el.appendChild(typeof f === "string" ? document.createTextNode(f) : f);
    }
    return el;
  }

  function autoAltura(t) { t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; }

  /* Área de texto que cresce sozinha. aoMudar(valor) é chamado a cada tecla. */
  function areaTexto(valor, aoMudar, attrs) {
    var t = h("textarea", attrs || {});
    t.value = valor || "";
    t.addEventListener("input", function () { autoAltura(t); aoMudar(t.value); });
    setTimeout(function () { autoAltura(t); }, 0);
    return t;
  }

  function faixa(msg) {
    var f = document.getElementById("faixa-aviso");
    f.textContent = msg;
    f.hidden = false;
  }

  var timerSalvo;
  function mostrarSalvo() {
    var s = document.getElementById("salvo");
    s.textContent = "Salvo ✓";
    s.classList.remove("visivel");
    void s.offsetWidth; // reinicia a animação
    s.classList.add("visivel");
    clearTimeout(timerSalvo);
    timerSalvo = setTimeout(function () { s.classList.remove("visivel"); }, 1400);
  }

  var timerToast;
  function toast(msg, tipo) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.className = "toast visivel" + (tipo ? " toast--" + tipo : "");
    clearTimeout(timerToast);
    timerToast = setTimeout(function () { t.className = "toast"; }, 3600);
  }

  function selos(item) {
    return [
      item.essencial ? h("span", { class: "selo selo--importante", text: "importante" }) : null,
      item.novo ? h("span", { class: "selo selo--nova", text: "nova" }) : null
    ];
  }

  function trocarTokens(t) { return String(t).replace(/\{cliente\}/g, Q.cliente); }

  /* ---- Efeitos ---- */
  var observador = ("IntersectionObserver" in window && !semMovimento)
    ? new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("mostrado"); observador.unobserve(e.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px" })
    : null;

  function revelar(el) {
    if (!observador) { el.classList.add("mostrado"); return el; }
    el.classList.add("revelar");
    observador.observe(el);
    return el;
  }

  function animarEntrada(filhos) {
    filhos.forEach(function (el, i) {
      if (!el || !el.classList) return;
      el.classList.add("entrar");
      el.style.setProperty("--i", Math.min(i, 8));
    });
  }

  function confete() {
    if (semMovimento) return;
    var cores = ["#0f766e", "#14b8a6", "#f59e0b", "#ec4899", "#6366f1", "#22c55e"];
    var caixa = h("div", { class: "confete", "aria-hidden": "true" });
    for (var i = 0; i < 28; i++) {
      var p = h("span");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = cores[i % cores.length];
      p.style.animationDelay = Math.random() * 0.25 + "s";
      p.style.setProperty("--x", (Math.random() * 160 - 80) + "px");
      p.style.setProperty("--r", (Math.random() * 720 - 360) + "deg");
      caixa.appendChild(p);
    }
    document.body.appendChild(caixa);
    setTimeout(function () { caixa.remove(); }, 1800);
  }

  function brilhar(el) {
    if (!el || semMovimento) return;
    el.classList.remove("brilho");
    void el.offsetWidth;
    el.classList.add("brilho");
  }

  /* ================= 3. REGRAS ================= */
  function servicosMarcados() {
    var v = getR(Q.perguntaServicos || "servicos");
    return Array.isArray(v) ? v : [];
  }
  function visivel(item) {
    var c = item.mostrarSe;
    if (!c) return true;
    var marcados = servicosMarcados();
    if (c.inclui) return marcados.indexOf(c.inclui) >= 0;
    if (c.naoInclui) return marcados.length > 0 && marcados.indexOf(c.naoInclui) < 0;
    return true;
  }
  function itensVisiveis(bloco) { return bloco.itens.filter(visivel); }

  function personalizadasDe(item) {
    var v = getR(item.id);
    return Array.isArray(v) ? v.filter(function (s) { return s && typeof s === "object"; }) : [];
  }
  function preenchida(s) { return !!((s.paciente || "").trim() || (s.resposta || "").trim()); }
  function personalizadasPreenchidas(item) { return personalizadasDe(item).filter(preenchida); }

  function valorTemConteudo(item) { return !vazio(getR(item.id)); }
  function itemRespondido(item) {
    if (item.tipo === "personalizadas") return personalizadasPreenchidas(item).length > 0;
    if (item.tipo === "situacao") {
      if (getR(item.id + ".resposta")) return true;
      if (!item.acaoFixa && getR(item.id + ".acao")) return true;
      return (item.extras || []).some(valorTemConteudo);
    }
    return valorTemConteudo(item);
  }
  function progressoBloco(bloco) {
    var vis = itensVisiveis(bloco);
    return { feitos: vis.filter(itemRespondido).length, total: vis.length };
  }
  function progressoGeral() {
    var f = 0, t = 0;
    Q.blocos.forEach(function (b) { var p = progressoBloco(b); f += p.feitos; t += p.total; });
    return { feitos: f, total: t, pct: t ? Math.round((f / t) * 100) : 0 };
  }

  function atualizarBarraTopo() {
    var barra = document.getElementById("barra-topo");
    if (barra) barra.style.width = progressoGeral().pct + "%";
  }

  /* Comemora quando o bloco aberto chega a 100% */
  var blocoAberto = null;
  var blocoJaCompleto = false;
  function verificarBlocoCompleto() {
    if (!blocoAberto) return;
    var p = progressoBloco(blocoAberto);
    var completo = p.total > 0 && p.feitos === p.total;
    if (completo && !blocoJaCompleto) {
      confete();
      toast("Bloco completo! 🎉 Que tal já enviar?", "sucesso");
    }
    blocoJaCompleto = completo;
  }

  /* ================= 4. CAMPOS ================= */
  function idCampo(item) { return "f_" + item.id.replace(/[^\w-]/g, "_"); }

  function campoTexto(item, multilinha) {
    if (multilinha) {
      return areaTexto(getR(item.id), function (v) { setR(item.id, v.trim() ? v : ""); },
        { class: "campo", rows: "3", id: idCampo(item) });
    }
    var el = h("input", { class: "campo", type: "text", id: idCampo(item), maxlength: "300" });
    el.value = getR(item.id) || "";
    el.addEventListener("input", function () { setR(item.id, el.value.trim() ? el.value : ""); });
    return el;
  }

  /* Número: só dígitos, de 0 a 999. Mostra aviso se a pessoa digitar outra coisa. */
  function campoNumero(item) {
    var aviso = h("div", { class: "erro-campo", role: "alert", hidden: true, text: "Use só números (0 a 999)." });
    var el = h("input", { class: "campo", type: "text", inputmode: "numeric", pattern: "[0-9]*", maxlength: "3", id: idCampo(item), autocomplete: "off" });
    var atual = getR(item.id);
    el.value = /^\d{1,3}$/.test(String(atual)) ? atual : "";
    el.addEventListener("input", function () {
      var limpo = el.value.replace(/\D/g, "").slice(0, 3);
      aviso.hidden = limpo === el.value;
      el.classList.toggle("campo--erro", !aviso.hidden);
      if (limpo !== el.value) el.value = limpo;
      setR(item.id, limpo);
    });
    return h("div", null,
      h("div", { class: "campo-numero" }, el, item.unidade ? h("span", { class: "suave", text: item.unidade }) : null),
      aviso);
  }

  function campoEscolha(item, multipla) {
    var lista = h("div", { class: "opcoes", role: multipla ? "group" : "radiogroup", "aria-labelledby": "l_" + idCampo(item) });
    var opcoes = (item.opcoes || []).slice();
    if (item.outro) opcoes.push("Outro");

    var outroInput = h("input", { class: "campo outro-campo", type: "text", placeholder: "Escreva aqui", maxlength: "300", "aria-label": "Outro: escreva aqui" });
    outroInput.value = getR(item.id + ".outro") || "";
    outroInput.addEventListener("input", function () { setR(item.id + ".outro", outroInput.value); });

    function atual() {
      var v = getR(item.id);
      return multipla ? (Array.isArray(v) ? v : []) : (typeof v === "string" ? v : "");
    }
    function atualizarVisual() {
      var v = atual();
      Array.prototype.forEach.call(lista.querySelectorAll(".opcao"), function (lbl) {
        var marcado = multipla ? v.indexOf(lbl.dataset.valor) >= 0 : v === lbl.dataset.valor;
        lbl.classList.toggle("marcada", marcado);
        lbl.querySelector("input").checked = marcado;
      });
      outroInput.hidden = !(multipla ? v.indexOf("Outro") >= 0 : v === "Outro");
    }

    opcoes.forEach(function (op) {
      var input = h("input", { type: multipla ? "checkbox" : "radio", name: "c_" + item.id, value: op });
      var lbl = h("label", { class: "opcao" }, input, h("span", { text: op }));
      lbl.dataset.valor = op;
      input.addEventListener("click", function (ev) {
        if (multipla) {
          var v = atual().slice();
          var i = v.indexOf(op);
          if (input.checked && i < 0) v.push(op);
          if (!input.checked && i >= 0) v.splice(i, 1);
          setR(item.id, v);
        } else if (atual() === op) {
          // Tocar de novo na opção marcada desmarca (corrige toque sem querer)
          ev.preventDefault();
          setR(item.id, "");
        } else {
          setR(item.id, op);
        }
        setTimeout(atualizarVisual, 0);
        if (op === "Outro" && input.checked) setTimeout(function () { outroInput.focus(); }, 0);
      });
      lista.appendChild(lbl);
    });
    if (item.outro) lista.appendChild(outroInput);
    atualizarVisual();
    return lista;
  }

  function campoPara(item) {
    switch (item.tipo) {
      case "texto": return campoTexto(item, false);
      case "paragrafo": return campoTexto(item, true);
      case "numero": return campoNumero(item);
      case "escolha": return campoEscolha(item, false);
      case "multipla": return campoEscolha(item, true);
      default: return null;
    }
  }

  function pergunta(item, dentroDeSituacao) {
    var ehGrupo = item.tipo === "escolha" || item.tipo === "multipla";
    var rotulo = ehGrupo
      ? h("div", { class: "pergunta__rotulo", id: "l_" + idCampo(item) }, item.rotulo, selos(item))
      : h("label", { class: "pergunta__rotulo", for: idCampo(item) }, item.rotulo, selos(item));
    var el = h("div", { class: dentroDeSituacao ? "extra" : "cartao" },
      rotulo,
      item.ajuda ? h("div", { class: "pergunta__ajuda", text: item.ajuda }) : null,
      campoPara(item)
    );
    return dentroDeSituacao ? el : revelar(el);
  }

  /* ================= 5. SITUAÇÕES ================= */

  /* Botões "o que a assistente pode fazer" (situações do banco e próprias) */
  function chipsAcao(getAtual, setAtual) {
    var caixa = h("div", { class: "acoes", role: "group", "aria-label": "O que a assistente pode fazer" });
    function marcar() {
      var v = getAtual();
      Array.prototype.forEach.call(caixa.children, function (c) {
        var on = c.dataset.id === v;
        c.classList.toggle("marcado", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    Q.acoes.forEach(function (a) {
      var chip = h("button", { type: "button", class: "chip", text: a.rotulo, "aria-pressed": "false" });
      chip.dataset.id = a.id;
      chip.addEventListener("click", function () {
        setAtual(getAtual() === a.id ? "" : a.id);
        marcar();
      });
      caixa.appendChild(chip);
    });
    marcar();
    return caixa;
  }

  function painelSugestoes(lista, textarea, abrir) {
    if (!lista || !lista.length) return null;
    function aplicar(texto, juntar) {
      if (!juntar && textarea.value.trim() && !window.confirm("Trocar o que você escreveu por esta sugestão?")) return;
      textarea.value = juntar && textarea.value.trim() ? textarea.value.trim() + " " + texto : texto;
      textarea.dispatchEvent(new Event("input"));
      brilhar(textarea.parentNode);
      toast((juntar ? "Juntei!" : "Pronto!") + " Agora ajuste do seu jeito ✍️");
    }
    return h("details", { class: "sugestoes", open: abrir ? true : null },
      h("summary", { text: "💡 Ver sugestões (" + lista.length + ")" }),
      h("p", { class: "suave", style: "margin:6px 0 8px", text: "Use, junte e edite. O que estiver entre [colchetes] a assistente preenche na hora." }),
      lista.map(function (s) {
        var texto = trocarTokens(s);
        return h("div", { class: "sugestao" },
          h("div", { class: "sugestao__texto", text: texto }),
          h("div", { class: "sugestao__botoes" },
            h("button", { type: "button", class: "mini", onclick: function () { aplicar(texto, false); } }, "Usar"),
            h("button", { type: "button", class: "mini mini--sec", onclick: function () { aplicar(texto, true); } }, "Juntar")
          )
        );
      })
    );
  }

  function balaoPaciente(texto) {
    return h("div", { class: "balao balao--paciente" },
      h("div", { class: "balao__quem", text: "Paciente" }),
      h("div", { text: texto }),
      h("span", { class: "balao__hora", text: "agora" })
    );
  }

  function balaoResposta(rotulo, textarea) {
    return h("div", { class: "balao balao--resposta" }, h("div", { class: "balao__quem", text: rotulo }), textarea);
  }

  function temSugestoes(item) {
    var l = SUG[item.id] || item.sugestoes;
    return item.tipo === "situacao" && !item.semResposta && !!(l && l.length);
  }

  function situacao(item, abrirSugestoes) {
    var chat = h("div", { class: "chat" });
    var areaResp = null;
    var rotuloResp = item.rotuloResposta || "Como você responderia?";
    if (item.paciente) chat.appendChild(balaoPaciente(item.paciente));
    if (!item.semResposta) {
      areaResp = areaTexto(getR(item.id + ".resposta"),
        function (v) { setR(item.id + ".resposta", v.trim() ? v : ""); },
        { rows: "2", placeholder: "Escreva como você mandaria no WhatsApp…", "aria-label": rotuloResp });
      chat.appendChild(balaoResposta(rotuloResp, areaResp));
    }

    var corpo = h("div", { class: "situacao__corpo" });
    if (areaResp) {
      var painel = painelSugestoes(SUG[item.id] || item.sugestoes, areaResp, abrirSugestoes);
      if (painel) corpo.appendChild(painel);
    }
    if (item.acaoFixa) {
      corpo.appendChild(h("div", { class: "nota-fixa", text: "🔒 Aqui a assistente não resolve sozinha: ela responde com cuidado e te chama na hora." }));
    } else if (!item.semResposta) {
      corpo.appendChild(h("div", { class: "pergunta__rotulo", style: "margin-top:12px", text: "E a assistente, o que pode fazer?" }));
      corpo.appendChild(chipsAcao(
        function () { return getR(item.id + ".acao") || ""; },
        function (v) { setR(item.id + ".acao", v); }
      ));
    }
    (item.extras || []).forEach(function (x) { corpo.appendChild(pergunta(x, true)); });

    return revelar(h("div", { class: "cartao situacao" },
      (item.contexto || item.essencial || item.novo)
        ? h("div", { class: "situacao__contexto" }, item.contexto || "", selos(item))
        : null,
      chat,
      corpo.childNodes.length ? corpo : null
    ));
  }

  /* ---- Colar conversa do WhatsApp (com limpeza de dados) ---- */
  var RE_COPIA = /^\[([^\]]{4,40})\]\s*([^:]{1,60}?):\s?(.*)$/;   // [10:15, 11/12/2026] Nome: texto
  var RE_EXPORT = /^(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s+\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AaPp]\.?\s?[Mm]\.?)?\s+-\s+([^:]{1,60}?):\s?(.*)$/; // 11/12/2026 10:15 - Nome: texto
  var PALAVRAS_COMUNS = ["dra", "dr", "doutora", "doutor", "consultorio", "consultório", "odonto", "odontologia", "clinica", "clínica", "dentista"];

  function lerConversa(texto) {
    var msgs = [];
    texto.replace(/\r/g, "").split("\n").forEach(function (linha) {
      var m = linha.match(RE_COPIA) || linha.match(RE_EXPORT);
      if (m) msgs.push({ autor: m[2].trim(), texto: m[3] });
      else if (msgs.length && linha.trim()) msgs[msgs.length - 1].texto += "\n" + linha;
    });
    return msgs;
  }

  function escaparRegex(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function limparTexto(t, nomes) {
    var r = String(t);
    r = r.replace(/<\s*(m[ií]dia oculta|media omitted|arquivo de m[ií]dia oculto)\s*>/gi, "[mídia]");
    r = r.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[e-mail]");
    r = r.replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[CPF]");
    r = r.replace(/(\+?55\s?)?\(?\b\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b/g, "[telefone]");
    (nomes || []).forEach(function (n) {
      n.split(/[\s.]+/).filter(function (p) {
        return p.length >= 3 && PALAVRAS_COMUNS.indexOf(p.toLowerCase()) < 0;
      }).forEach(function (parte) {
        var re = new RegExp("(^|[^\\p{L}\\p{N}])(" + escaparRegex(parte) + ")(?=$|[^\\p{L}\\p{N}])", "giu");
        r = r.replace(re, "$1[nome]");
      });
    });
    return r.trim();
  }

  function paresDaConversa(msgs, eu, nomes) {
    var pares = [];
    var atual = null;
    msgs.forEach(function (m) {
      var texto = limparTexto(m.texto, nomes);
      if (!texto) return;
      if (m.autor !== eu) {
        if (!atual || atual.resposta) { atual = { paciente: "", resposta: "" }; pares.push(atual); }
        atual.paciente += (atual.paciente ? "\n" : "") + texto;
      } else {
        if (!atual) { atual = { paciente: "", resposta: "" }; pares.push(atual); }
        atual.resposta += (atual.resposta ? "\n" : "") + texto;
      }
    });
    return pares;
  }

  function importador(aoImportar) {
    var area = areaTexto("", function () {}, { class: "campo", rows: "4", placeholder: "Cole aqui a conversa copiada do WhatsApp…", "aria-label": "Conversa copiada do WhatsApp" });
    var passo2 = h("div");

    function terminar(pares) {
      aoImportar(pares);
      area.value = "";
      autoAltura(area);
      passo2.replaceChildren();
    }

    function transformar() {
      var texto = area.value;
      if (!texto.trim()) { toast("Cole uma conversa primeiro.", "erro"); return; }
      var msgs = lerConversa(texto);
      var autores = msgs.map(function (m) { return m.autor; }).filter(function (v, i, a) { return a.indexOf(v) === i; });
      if (!msgs.length || autores.length < 2) {
        // Formato não reconhecido: vira uma situação só, para ela separar à mão
        terminar([{ paciente: limparTexto(texto, autores), resposta: "" }]);
        return;
      }
      passo2.replaceChildren(h("div", { class: "extra entrar" },
        h("div", { class: "pergunta__rotulo", text: "Qual destes nomes é você?" }),
        h("p", { class: "suave", text: "Os nomes não são enviados: viram \"Paciente\" e \"Dra.\"." }),
        h("div", { class: "acoes" }, autores.map(function (a) {
          return h("button", { type: "button", class: "chip", onclick: function () { terminar(paresDaConversa(msgs, a, autores)); } }, a);
        }))
      ));
    }

    return h("details", { class: "cartao importador" },
      h("summary", { text: "📋 Colar uma conversa real do WhatsApp" }),
      h("ol", { class: "passos" },
        h("li", { text: "No WhatsApp, toque e segure numa mensagem e marque as outras da conversa." }),
        h("li", { text: "Toque em Copiar." }),
        h("li", { text: "Volte aqui, cole no campo abaixo e toque em Transformar." })
      ),
      h("p", { class: "aviso-lgpd", text: "🔒 Telefones, CPF, e-mails, datas e os nomes da conversa são apagados sozinhos. Mesmo assim, confira o texto e apague qualquer nome ou dado de paciente que tenha sobrado." }),
      area,
      h("div", { class: "botoes" }, h("button", { type: "button", class: "btn", onclick: transformar }, "Transformar em situações")),
      passo2
    );
  }

  /* ---- Situações criadas pela própria pessoa ---- */
  function novoId() { return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function personalizadas(item) {
    var caixa = h("div");
    var lista = personalizadasDe(item).slice();
    var avisoRevisao = false;

    function gravar() { setR(item.id, lista.slice()); }

    function cartao(s, i) {
      var tPac = areaTexto(s.paciente, function (v) { s.paciente = v; gravar(); },
        { rows: "2", placeholder: "Ex.: \"Oi, meu dente quebrou comendo, consegue me ver hoje?\"", "aria-label": "Mensagem do paciente" });
      var tResp = areaTexto(s.resposta, function (v) { s.resposta = v; gravar(); },
        { rows: "2", placeholder: "Escreva como você respondeu ou responderia…", "aria-label": "Como você respondeu" });

      return revelar(h("div", { class: "cartao situacao" },
        h("div", { class: "situacao__contexto" }, "Situação " + (i + 1) + (s.origem === "conversa" ? " · da conversa colada (confira os nomes)" : "")),
        h("div", { class: "chat" },
          h("div", { class: "balao balao--paciente balao--editavel" }, h("div", { class: "balao__quem", text: "Mensagem do paciente" }), tPac),
          balaoResposta("Como você respondeu?", tResp)
        ),
        h("div", { class: "situacao__corpo" },
          h("div", { class: "pergunta__rotulo", text: "E a assistente, o que pode fazer?" }),
          chipsAcao(function () { return s.acao || ""; }, function (v) { s.acao = v; gravar(); }),
          h("div", { style: "text-align:right;margin-top:8px" },
            h("button", { type: "button", class: "btn btn--link", onclick: function () {
              if (preenchida(s) && !window.confirm("Remover esta situação?")) return;
              lista.splice(i, 1);
              gravar();
              desenhar();
              toast("Situação removida.");
            } }, "Remover esta situação"))
        )
      ));
    }

    function desenhar(focarUltima) {
      var filhos = [importador(function (pares) {
        pares.forEach(function (p) {
          lista.push({ id: novoId(), paciente: p.paciente, resposta: p.resposta, acao: "", origem: "conversa" });
        });
        gravar();
        avisoRevisao = true;
        desenhar();
        toast(pares.length + (pares.length === 1 ? " situação criada" : " situações criadas") + ". Confira os textos!", "sucesso");
      })];
      if (avisoRevisao) {
        filhos.push(h("div", { class: "cartao aviso-revisao entrar" },
          h("p", { style: "margin:0", text: "✅ Conversa transformada. Confira cada situação abaixo: apague nomes ou dados que tenham sobrado e marque o que a assistente pode fazer." })));
      }
      lista.forEach(function (s, i) { filhos.push(cartao(s, i)); });
      if (!lista.length) {
        filhos.push(h("div", { class: "cartao" },
          h("p", { class: "suave", style: "margin:0", text: "Nenhuma situação ainda. Cole uma conversa acima ou crie uma do zero." })));
      }
      filhos.push(h("button", { type: "button", class: "btn btn--sec", onclick: function () {
        lista.push({ id: novoId(), paciente: "", resposta: "", acao: "" });
        gravar();
        desenhar(true);
      } }, "+ Criar uma situação do zero"));
      caixa.replaceChildren.apply(caixa, filhos);
      if (focarUltima) {
        var areas = caixa.querySelectorAll(".balao--editavel textarea");
        var ultima = areas[areas.length - 1];
        if (ultima) { ultima.scrollIntoView({ block: "center", behavior: semMovimento ? "auto" : "smooth" }); ultima.focus(); }
      }
    }
    desenhar(false);
    return caixa;
  }

  /* ================= 6. TEXTO E ENVIO ================= */
  function textoValor(item) {
    var v = getR(item.id);
    if (vazio(v)) return null;
    var outro = getR(item.id + ".outro");
    function comOutro(x) { return x === "Outro" && outro ? "Outro: " + outro : x; }
    if (Array.isArray(v)) return v.map(comOutro).join("; ");
    if (item.tipo === "numero" && item.unidade) return v + " " + item.unidade;
    return comOutro(String(v));
  }

  function rotuloAcao(id) {
    var a = Q.acoes.filter(function (x) { return x.id === id; })[0];
    return a ? a.rotulo : id;
  }

  function linhasSituacao(contexto, paciente, resposta, acao, extras) {
    var p = [];
    if (contexto) p.push("_" + contexto + "_");
    if (paciente) p.push("💬 Paciente: " + paciente);
    if (resposta) p.push("✍️ Dra.: " + resposta);
    if (acao) p.push("➡️ Assistente: " + rotuloAcao(acao));
    (extras || []).forEach(function (e) { p.push(e); });
    return p.join("\n");
  }

  function montarTexto(blocos) {
    var lista = blocos || Q.blocos;
    var linhas = [];
    var total = 0;
    var agora = new Date();
    linhas.push("*Questionário da assistente virtual*");
    linhas.push(Q.cliente + " · versão " + Q.versao);
    linhas.push("Enviado em " + agora.toLocaleDateString("pt-BR") + " às " + agora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
    if (lista.length === 1) linhas.push("Bloco: " + lista[0].titulo);
    if (modoTeste) linhas.push("(MODO TESTE)");

    lista.forEach(function (b) {
      var bloco = [];
      itensVisiveis(b).forEach(function (item) {
        if (item.tipo === "personalizadas") {
          personalizadasPreenchidas(item).forEach(function (s, n) {
            bloco.push(linhasSituacao((s.origem === "conversa" ? "Conversa real" : "Situação criada pela Dra.") + " (" + (n + 1) + ")",
              (s.paciente || "").trim(), (s.resposta || "").trim(), s.acao));
            total++;
          });
        } else if (item.tipo === "situacao") {
          if (!itemRespondido(item)) return;
          var extras = (item.extras || []).map(function (x) { var tv = textoValor(x); return tv ? "• " + x.rotulo + " " + tv : null; }).filter(Boolean);
          bloco.push(linhasSituacao(item.contexto, item.paciente, (getR(item.id + ".resposta") || "").trim(),
            item.acaoFixa || getR(item.id + ".acao"), extras));
          total++;
        } else {
          var tv = textoValor(item);
          if (tv) { bloco.push("• " + item.rotulo + "\n" + tv.trim()); total++; }
        }
      });
      if (bloco.length) {
        linhas.push("");
        linhas.push("*" + (b.icone ? b.icone + " " : "") + b.titulo.toUpperCase() + "*");
        linhas.push(bloco.join("\n\n"));
      }
    });
    linhas.push("");
    linhas.push("✅ FIM – " + total + (total === 1 ? " resposta" : " respostas"));
    return { texto: linhas.join("\n"), total: total };
  }

  /* Envio sempre direto na conversa do responsável.
     Longo: partes numeradas; a última termina com "✅ FIM".
     Nenhuma parte passa do limite, nem uma resposta gigante sozinha. */
  var LIMITE_LINK = 3500;
  var FOLGA = 200; // espaço para o "(parte X de N)"

  function numeroWhats() { return String(Q.whatsapp || "").replace(/\D/g, ""); }
  function linkWhats(texto) { return "https://wa.me/" + numeroWhats() + "?text=" + encodeURIComponent(texto); }
  function cabe(texto) { return linkWhats(texto).length <= LIMITE_LINK - FOLGA; }

  /* Quebra um pedaço grande em pedaços que cabem: por espaço/linha; palavra gigante é cortada */
  function quebrar(pedaco) {
    if (cabe(pedaco)) return [pedaco];
    var saida = [];
    var atual = "";
    pedaco.split(/(\s+)/).forEach(function (tok) {
      var tentativa = atual + tok;
      if (cabe(tentativa)) { atual = tentativa; return; }
      if (atual.trim()) saida.push(atual);
      atual = /^\s+$/.test(tok) ? "" : tok;
      while (!cabe(atual)) {
        var n = Math.max(1, Math.floor(atual.length / 2));
        saida.push(atual.slice(0, n));
        atual = atual.slice(n);
      }
    });
    if (atual.trim()) saida.push(atual);
    return saida;
  }

  function dividirEmPartes(texto) {
    if (linkWhats(texto).length <= LIMITE_LINK) return [texto];
    var pedacos = [];
    texto.split("\n\n").forEach(function (p) { pedacos = pedacos.concat(quebrar(p)); });
    var partes = [];
    var atual = "";
    pedacos.forEach(function (p) {
      var tentativa = atual ? atual + "\n\n" + p : p;
      if (!atual || cabe(tentativa)) atual = tentativa;
      else { partes.push(atual); atual = p; }
    });
    if (atual) partes.push(atual);
    return partes.map(function (p, i) { return "(parte " + (i + 1) + " de " + partes.length + ")\n" + p; });
  }

  function abrirWhats(texto) { window.open(linkWhats(texto), "_blank"); }

  function areaEnvio(blocos, rotuloBotao) {
    var r = montarTexto(blocos);
    if (!r.total) return null;
    var partes = dividirEmPartes(r.texto);
    if (partes.length === 1) {
      return h("div", { class: "envio" },
        h("button", { type: "button", class: "btn btn--whats", onclick: function () { abrirWhats(partes[0]); } }, rotuloBotao),
        h("p", { class: "suave", style: "text-align:center;margin:6px 0 0", text: "Abre o WhatsApp na conversa com o " + Q.responsavel + ". É só tocar em enviar." })
      );
    }
    return h("div", { class: "envio" },
      h("p", { style: "margin:0 0 8px", text: "São " + r.total + " respostas, então vão em " + partes.length + " partes. Toque em cada botão, envie no WhatsApp e volte aqui para a próxima." }),
      h("div", { class: "botoes" }, partes.map(function (parte, i) {
        var b = h("button", { type: "button", class: "btn btn--whats" }, "Enviar parte " + (i + 1) + " de " + partes.length);
        b.addEventListener("click", function () {
          abrirWhats(parte);
          b.textContent = "Parte " + (i + 1) + " enviada ✓";
          b.className = "btn btn--sec feito";
        });
        return b;
      }))
    );
  }

  function copiar(texto) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(texto).then(function () { return true; }, function () { return copiarAntigo(texto); });
    }
    return Promise.resolve(copiarAntigo(texto));
  }
  function copiarAntigo(texto) {
    var t = h("textarea", { style: "position:fixed;opacity:0", "aria-hidden": "true" });
    t.value = texto;
    document.body.appendChild(t);
    t.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    t.remove();
    return ok;
  }

  /* ================= 6b. RECUPERAR RESPOSTAS ================= */
  /* As respostas ficam só neste celular/navegador. Se a pessoa abrir o link
     por outro caminho (outro navegador, outro celular), a página aparece em
     branco. Aqui ela cola o texto que já mandou no WhatsApp e a página
     preenche de volta. Regras de segurança:
       - só preenche o que estiver EM BRANCO (nunca apaga nem troca nada);
       - se o mesmo bloco foi mandado mais de uma vez, vale a última versão colada;
       - nada sai do celular: é só leitura do texto colado. */
  var RE_DRA = /\n?✍️?\s*Dra\.:\s?/;
  var RE_ASSIST = /\n?➡️?\s*Assistente:\s?/;
  var RE_PAC = /^💬\s*Paciente:\s?/;
  var RE_PERS = /^(Situação criada pela Dra\.|Conversa real) \(\d+\)$/;

  function limparColado(texto) {
    return String(texto || "")
      .replace(/\r/g, "")
      .replace(/ /g, " ")
      .split("\n")
      .map(function (l) {
        var m = l.match(RE_COPIA);                       // [20:11, 13/12/2026] Nome: texto
        if (m && /\d/.test(m[1])) l = m[3];
        l = l.replace(/\s+$/, "");
        var f = l.match(/^([_*~])(.+)\1$/);               // _contexto_  *TÍTULO*
        if (f) l = f[2];
        return l;
      })
      .filter(function (l) { return !/^\(parte \d+ de \d+\)$/.test(l.trim()); })
      .join("\n");
  }

  function acaoPorRotulo(r) {
    var a = Q.acoes.filter(function (x) { return x.rotulo === r.trim(); })[0];
    return a ? a.id : "";
  }

  /* Converte o texto de uma resposta de volta para o valor do campo */
  function valorDoTexto(item, t) {
    t = (t || "").trim();
    if (!t) return null;
    if (item.tipo === "texto" || item.tipo === "paragrafo") return { v: t };
    if (item.tipo === "numero") {
      var n = t.replace(item.unidade ? item.unidade : "", "").trim();
      return /^\d{1,3}$/.test(n) ? { v: n } : null;
    }
    var opcoes = item.opcoes || [];
    function um(x) {
      x = x.trim();
      if (opcoes.indexOf(x) >= 0) return { v: x };
      if (item.outro) return { v: "Outro", outro: x.replace(/^Outro:\s?/, "") };
      return null;
    }
    if (item.tipo === "escolha") return um(t);
    if (item.tipo === "multipla") {
      var vals = [], outro = null;
      t.split(/;\s*/).forEach(function (x) {
        var r = um(x);
        if (!r) return;
        if (vals.indexOf(r.v) < 0) vals.push(r.v);
        if (r.outro) outro = r.outro;
      });
      return vals.length ? { v: vals, outro: outro } : null;
    }
    return null;
  }

  function lerTextoEnviado(textoBruto) {
    var texto = "\n" + limparColado(textoBruto) + "\n";
    var marcas = [];   // { pos, fim, tipo, item }
    function achar(trecho, tipo, item, comecoDeLinha) {
      if (!trecho) return;
      var alvo = (comecoDeLinha ? "\n" : "") + trecho;
      var i = texto.indexOf(alvo);
      while (i >= 0) {
        var ini = comecoDeLinha ? i + 1 : i;
        var fim = i + alvo.length;
        // a marca precisa terminar no fim da linha (evita pegar pedaço de outra frase)
        if (texto.charAt(fim) === "\n") marcas.push({ pos: ini, fim: fim, tipo: tipo, item: item });
        i = texto.indexOf(alvo, i + 1);
      }
    }
    Q.blocos.forEach(function (b) {
      achar((b.icone ? b.icone + " " : "") + b.titulo.toUpperCase(), "fronteira", null, true);
      b.itens.forEach(function (item) {
        if (item.tipo === "situacao") {
          if (item.contexto) achar(item.contexto, item.paciente ? "fronteira" : "situacao", item, true);
          if (item.paciente) achar("💬 Paciente: " + item.paciente, "situacao", item, true);
        } else if (item.tipo !== "personalizadas") {
          achar("• " + item.rotulo, "campo", item, true);
        }
      });
    });
    achar("✅ FIM", "fronteira", null, true);
    achar("Questionário da assistente virtual", "fronteira", null, true);
    // situações próprias
    var re = /\n((Situação criada pela Dra\.|Conversa real) \(\d+\))\n/g, m;
    while ((m = re.exec(texto))) { marcas.push({ pos: m.index + 1, fim: m.index + 1 + m[1].length, tipo: "pessoal" }); re.lastIndex = m.index + 1; }

    marcas.sort(function (a, b) { return a.pos - b.pos || b.fim - a.fim; });
    var achados = {};      // id -> {item, valor...}  (a última versão vence)
    var pessoais = [];
    marcas.forEach(function (mk, i) {
      var prox = marcas[i + 1];
      while (prox && prox.pos < mk.fim) prox = marcas[marcas.indexOf(prox) + 1];
      var seg = texto.slice(mk.fim, prox ? prox.pos : texto.length).replace(/^\n+|\s+$/g, "");
      if (mk.tipo === "campo") {
        var vc = valorDoTexto(mk.item, seg);
        if (vc) achados[mk.item.id] = { tipo: "campo", item: mk.item, valor: vc };
      } else if (mk.tipo === "situacao") {
        var it = mk.item, r = { tipo: "situacao", item: it, resposta: "", acao: "", extras: {} };
        var linhas = seg.split("\n");
        var corpo = [];
        linhas.forEach(function (l) {
          var ex = (it.extras || []).filter(function (x) { return l.indexOf("• " + x.rotulo + " ") === 0; })[0];
          if (ex) { var ve = valorDoTexto(ex, l.slice(("• " + ex.rotulo + " ").length)); if (ve) r.extras[ex.id] = { item: ex, valor: ve }; }
          else corpo.push(l);
        });
        var c = corpo.join("\n");
        var partesA = c.split(RE_ASSIST);
        if (partesA.length > 1) r.acao = acaoPorRotulo(partesA[1].split("\n")[0]);
        var partesD = partesA[0].split(RE_DRA);
        if (partesD.length > 1) r.resposta = partesD.slice(1).join("").trim();
        if (r.resposta || r.acao || Object.keys(r.extras).length) achados[it.id] = r;
      } else if (mk.tipo === "pessoal") {
        var pa = seg.split(RE_ASSIST);
        var acaoP = pa.length > 1 ? acaoPorRotulo(pa[1].split("\n")[0]) : "";
        var pd = pa[0].split(RE_DRA);
        var pac = pd[0].replace(RE_PAC, "").trim();
        var resp = pd.length > 1 ? pd.slice(1).join("").trim() : "";
        if (pac || resp) pessoais.push({ paciente: pac, resposta: resp, acao: acaoP, origem: /^Conversa real/.test(texto.slice(mk.pos, mk.fim)) ? "conversa" : undefined });
      }
    });
    return { achados: achados, pessoais: pessoais };
  }

  /* Aplica só no que está em branco. Devolve quantas respostas voltaram. */
  function aplicarRecuperacao(lido) {
    var n = 0;
    function porCampo(item, vc) {
      if (!vazio(getR(item.id))) return false;
      memoria.respostas[item.id] = vc.v;
      if (vc.outro && vazio(getR(item.id + ".outro"))) memoria.respostas[item.id + ".outro"] = vc.outro;
      return true;
    }
    // "Seus serviços" primeiro: decide o que aparece
    var ids = Object.keys(lido.achados).sort(function (a, b) { return (a === (Q.perguntaServicos || "servicos") ? -1 : 0) - (b === (Q.perguntaServicos || "servicos") ? -1 : 0); });
    ids.forEach(function (id) {
      var a = lido.achados[id];
      if (a.tipo === "campo") { if (porCampo(a.item, a.valor)) n++; return; }
      var mudou = false;
      if (a.resposta && vazio(getR(id + ".resposta"))) { memoria.respostas[id + ".resposta"] = a.resposta; mudou = true; }
      if (a.acao && !a.item.acaoFixa && vazio(getR(id + ".acao"))) { memoria.respostas[id + ".acao"] = a.acao; mudou = true; }
      Object.keys(a.extras).forEach(function (eid) { if (porCampo(a.extras[eid].item, a.extras[eid].valor)) mudou = true; });
      if (mudou) n++;
    });
    if (lido.pessoais.length) {
      var itemPers = null;
      Q.blocos.forEach(function (b) { b.itens.forEach(function (i) { if (i.tipo === "personalizadas" && !itemPers) itemPers = i; }); });
      if (itemPers) {
        var lista = personalizadasDe(itemPers).slice();
        lido.pessoais.forEach(function (p) {
          var repetida = lista.some(function (s) { return (s.paciente || "").trim() === p.paciente && (s.resposta || "").trim() === p.resposta; });
          if (repetida) return;
          var nova = { id: novoId(), paciente: p.paciente, resposta: p.resposta, acao: p.acao || "" };
          if (p.origem) nova.origem = p.origem;
          lista.push(nova);
          n++;
        });
        memoria.respostas[itemPers.id] = lista;
      }
    }
    if (n) salvar();
    return n;
  }

  function cartaoRecuperar(destaque) {
    var area = areaTexto("", function () {}, { class: "campo", rows: "4", placeholder: "Cole aqui as mensagens que você já mandou…", "aria-label": "Mensagens já enviadas" });
    function recuperar() {
      if (!area.value.trim()) { toast("Cole as mensagens primeiro.", "erro"); return; }
      var n = aplicarRecuperacao(lerTextoEnviado(area.value));
      if (!n) {
        toast("Não achei respostas novas nesse texto. Se já estavam aqui, está tudo certo!", "erro");
        return;
      }
      toast(n + (n === 1 ? " resposta voltou" : " respostas voltaram") + " ✓ Confira os blocos.", "sucesso");
      confete();
      rotear();
    }
    return h("details", { class: "cartao recuperar" + (destaque ? " recuperar--destaque" : ""), open: destaque ? true : null },
      h("summary", { text: "🔄 Já respondi antes e sumiu tudo?" }),
      h("p", { class: "suave", text: "As respostas ficam guardadas só neste celular e neste navegador. Se você abriu o link por outro caminho, elas não aparecem, mas dá para trazer de volta:" }),
      h("ol", { class: "passos" },
        h("li", { text: "No WhatsApp, abra a conversa com o " + Q.responsavel + "." }),
        h("li", { text: "Toque e segure na mensagem que você mandou. Se foram várias partes, marque todas." }),
        h("li", { text: "Toque em Copiar, volte aqui, cole abaixo e toque em Recuperar." })
      ),
      h("p", { class: "aviso-lgpd", text: "Só preenche o que estiver em branco: nada do que você já escreveu aqui é apagado ou trocado." }),
      area,
      h("div", { class: "botoes" }, h("button", { type: "button", class: "btn", onclick: recuperar }, "Recuperar minhas respostas"))
    );
  }

  /* ================= 7. TELAS E NAVEGAÇÃO ================= */
  function topo(titulo, sub, comVoltar) {
    document.getElementById("topo-titulo").textContent = titulo;
    document.getElementById("topo-sub").textContent = sub || "";
    document.getElementById("btn-voltar").hidden = !comVoltar;
  }

  function mostrar(filhos) {
    animarEntrada(filhos);
    app.replaceChildren.apply(app, filhos);
    window.scrollTo(0, 0);
    atualizarBarraTopo();
  }

  function anel(pct) {
    return h("span", { class: "anel", style: "--p:" + pct, "aria-hidden": "true" });
  }

  function infoBloco(b) {
    var p = progressoBloco(b);
    var itemPers = b.itens.filter(function (i) { return i.tipo === "personalizadas"; })[0];
    if (itemPers) {
      var qtd = personalizadasPreenchidas(itemPers).length;
      return { pct: qtd ? 100 : 0, info: qtd + " criadas · " + (b.tempo || ""), status: qtd ? qtd + " ✓" : "começar", classe: qtd ? "completo" : "" };
    }
    if (b.dependeDeServicos && p.total === 0) {
      return { pct: 0, info: "aparecem conforme seus serviços", status: "marque seus serviços", classe: "" };
    }
    return {
      pct: p.total ? Math.round((p.feitos / p.total) * 100) : 0,
      info: p.total + " perguntas · " + (b.tempo || ""),
      status: p.feitos === 0 ? "começar" : (p.feitos === p.total ? "pronto ✓" : p.feitos + "/" + p.total),
      classe: p.feitos === 0 ? "" : (p.feitos === p.total ? "completo" : "parcial")
    };
  }

  function telaInicio() {
    blocoAberto = null;
    topo(Q.inicio.titulo, Q.cliente, false);
    var pg = progressoGeral();

    var intro = h("div", { class: "cartao cartao--destaque" },
      h("h1", null, "Oi! ", h("span", { class: "aceno", text: "👋" })),
      Q.inicio.texto.map(function (p) { return h("p", { text: p }); }),
      h("div", { class: "progresso-geral" },
        h("div", { class: "suave", text: pg.feitos + " de " + pg.total + " respondidas (" + pg.pct + "%)" }),
        h("div", { class: "barra" }, h("span", { style: "width:" + pg.pct + "%" }))
      )
    );

    var lista = Q.blocos.map(function (b) {
      var s = infoBloco(b);
      var temNovo = b.itens.some(function (i) { return i.novo; });
      return h("button", { type: "button", class: "bloco-link", onclick: function () { ir("#/bloco/" + b.id); } },
        h("span", { class: "bloco-link__icone" }, anel(s.pct), h("span", { class: "bloco-link__emoji", text: b.icone || "•" })),
        h("span", { class: "bloco-link__meio" },
          h("span", { class: "bloco-link__titulo" }, b.titulo,
            b.essencial ? h("span", { class: "selo selo--importante", text: "importante" }) : null,
            temNovo ? h("span", { class: "selo selo--nova", text: "novidade" }) : null),
          h("span", { class: "bloco-link__info", text: s.info })
        ),
        h("span", { class: "bloco-link__status " + s.classe, text: s.status })
      );
    });

    var nada = pg.feitos === 0;
    mostrar([intro].concat(nada ? [cartaoRecuperar(false)] : [], lista, [
      h("div", { class: "botoes" },
        h("button", { type: "button", class: "btn", onclick: function () { ir("#/resumo"); } }, "Enviar tudo para o " + Q.responsavel)),
      nada ? null : cartaoRecuperar(false),
      h("p", { class: "suave", style: "text-align:center;margin-top:18px", text: "Versão " + Q.versao })
    ]).filter(Boolean));
  }

  function telaBloco(id) {
    var idx = -1;
    Q.blocos.forEach(function (b, i) { if (b.id === id) idx = i; });
    if (idx < 0) { ir("#/"); return; }
    var b = Q.blocos[idx];
    blocoAberto = b;
    var p0 = progressoBloco(b);
    blocoJaCompleto = p0.total > 0 && p0.feitos === p0.total;
    topo((b.icone ? b.icone + " " : "") + b.titulo, "Bloco " + (idx + 1) + " de " + Q.blocos.length + " · " + (b.tempo || ""), true);

    var conteudo = [];
    if (b.descricao) conteudo.push(h("div", { class: "cartao cartao--destaque" }, h("p", { text: b.descricao, style: "margin:0" })));
    var vis = itensVisiveis(b);
    if (!vis.length && b.dependeDeServicos) {
      conteudo.push(h("div", { class: "cartao" },
        h("p", { text: "Primeiro marque o que você faz no bloco \"Seus serviços\". Depois as situações aparecem aqui." }),
        h("button", { type: "button", class: "btn", onclick: function () { ir("#/bloco/" + Q.blocos[0].id); } }, "Ir para Seus serviços")
      ));
    }
    var comSugestao = vis.filter(temSugestoes);
    if (comSugestao.length) {
      conteudo.push(h("div", { class: "cartao dica" },
        h("span", { class: "dica__icone", text: "💡", "aria-hidden": "true" }),
        h("p", { style: "margin:0" },
          h("strong", { text: "Dica: " }),
          "cada situação tem respostas prontas. Toque em ",
          h("strong", { text: "💡 Ver sugestões" }),
          ", escolha ", h("strong", { text: "Usar" }), " (troca) ou ", h("strong", { text: "Juntar" }),
          " (mistura com o que você escreveu) e ajuste do seu jeito.")
      ));
    }
    var primeiraVazia = comSugestao.filter(function (i) { return !getR(i.id + ".resposta"); })[0];
    vis.forEach(function (item) {
      if (item.tipo === "situacao") conteudo.push(situacao(item, item === primeiraVazia));
      else if (item.tipo === "personalizadas") conteudo.push(personalizadas(item));
      else conteudo.push(pergunta(item, false));
    });

    // Envio deste bloco: mensagens pequenas, nunca chegam cortadas
    var btnEnviar = h("button", { type: "button", class: "btn btn--whats" }, "Enviar este bloco para o " + Q.responsavel);
    btnEnviar.addEventListener("click", function () {
      var area = areaEnvio([b], "Abrir WhatsApp e enviar");
      if (!area) { toast("Responda pelo menos uma pergunta deste bloco antes de enviar.", "erro"); return; }
      area.classList.add("entrar");
      btnEnviar.replaceWith(area);
    });
    conteudo.push(revelar(h("div", { class: "cartao" },
      h("div", { class: "pergunta__rotulo", text: "Terminou este bloco?" }),
      h("p", { class: "suave", text: "Mande já para o " + Q.responsavel + ". Se mudar algo depois, é só mandar de novo." }),
      btnEnviar
    )));

    var prox = Q.blocos[idx + 1];
    conteudo.push(h("div", { class: "rodape-bloco" },
      h("button", { type: "button", class: "btn btn--sec", onclick: function () { ir("#/"); } }, "Ver blocos"),
      prox
        ? h("button", { type: "button", class: "btn", onclick: function () { ir("#/bloco/" + prox.id); } }, "Próximo ›")
        : h("button", { type: "button", class: "btn", onclick: function () { ir("#/resumo"); } }, "Revisar tudo")
    ));
    mostrar(conteudo);
  }

  function telaResumo() {
    blocoAberto = null;
    topo("Revisar e enviar", Q.cliente, true);
    var pg = progressoGeral();
    var faltam = [];
    Q.blocos.forEach(function (b) {
      itensVisiveis(b).forEach(function (i) {
        if (i.essencial && i.tipo !== "personalizadas" && !itemRespondido(i) && faltam.indexOf(b.titulo) < 0) faltam.push(b.titulo);
      });
    });
    var r = montarTexto();
    var envio = areaEnvio(null, "Enviar tudo para o " + Q.responsavel);

    mostrar([
      h("div", { class: "cartao cartao--destaque" },
        h("h2", { text: pg.feitos + " de " + pg.total + " respondidas" }),
        h("div", { class: "barra", style: "margin:8px 0 12px" }, h("span", { style: "width:" + pg.pct + "%" })),
        h("p", { class: "suave", text: "Pode enviar agora e continuar depois: o que você já respondeu fica guardado neste celular. Da próxima vez, é só enviar de novo." }),
        faltam.length
          ? h("p", { class: "suave", text: "Ainda faltam perguntas importantes em: " + faltam.join(", ") + "." })
          : h("p", { text: "Todas as perguntas importantes foram respondidas. Obrigado! 🙏" })
      ),
      envio || h("div", { class: "cartao" }, h("p", { style: "margin:0", text: "Ainda não há respostas para enviar." })),
      envio ? h("div", { style: "text-align:center;margin-top:10px" },
        h("button", { type: "button", class: "btn btn--link", onclick: function () {
          copiar(r.texto).then(function (ok) {
            toast(ok ? "Respostas copiadas! Cole numa conversa com o " + Q.responsavel + "." : "Não consegui copiar. Chame o " + Q.responsavel + ".", ok ? "sucesso" : "erro");
          });
        } }, "Não abriu? Copiar respostas")) : null,
      envio ? h("div", { class: "cartao", style: "margin-top:14px" },
        h("details", null,
          h("summary", { text: "Ver o que vai ser enviado" }),
          h("div", { class: "previa", text: r.texto }))) : null,
      h("div", { class: "botoes" },
        h("button", { type: "button", class: "btn btn--sec", onclick: function () { ir("#/"); } }, "Voltar aos blocos")),
      h("div", { style: "text-align:center" },
        h("button", { type: "button", class: "btn btn--link", onclick: recomecar }, "Apagar minhas respostas deste celular"))
    ].filter(Boolean));
  }

  function recomecar() {
    if (!window.confirm("Apagar todas as respostas guardadas neste celular? Isso não pode ser desfeito.")) return;
    memoria = vazia();
    try { localStorage.removeItem(CHAVE); } catch (e) { /* nada */ }
    toast("Respostas apagadas deste celular.");
    ir("#/");
  }

  function ir(hash) {
    if (location.hash === hash) rotear();
    else location.hash = hash;
  }
  function rotear() {
    var hash = location.hash || "#/";
    var m = hash.match(/^#\/bloco\/([\w-]+)/);
    if (m) telaBloco(m[1]);
    else if (hash === "#/resumo") telaResumo();
    else telaInicio();
  }

  /* Duas abas abertas: mantém a tela em dia com o que foi salvo na outra */
  window.addEventListener("storage", function (e) {
    if (e.key !== CHAVE) return;
    var novo = null;
    try { novo = normalizar(JSON.parse(e.newValue || "null")); } catch (x) { novo = null; }
    memoria = novo || vazia();
    rotear();
  });

  /* ================= INÍCIO ================= */
  carregar();
  if (!armazenamentoOk) faixa("Este navegador não está guardando as respostas. Responda um bloco por vez e envie ao terminar cada um.");
  if (modoTeste) document.getElementById("faixa-teste").hidden = false;
  document.getElementById("btn-voltar").addEventListener("click", function () { ir("#/"); });
  window.addEventListener("hashchange", rotear);
  rotear();
})();
