/* =========================================================
   Motor do Desafio.
   - 1 escolha por questão, mas pode trocar antes de conferir.
   - Botão "Conferir respostas" no final.
   - Se faltar questão, abre aviso (popup) indicando quais.
   - Gabarito/nota só após confirmar.
   - Resultado fica salvo e é restaurado ao reabrir a página.
   ========================================================= */
(function () {
  "use strict";

  const qs = (s, r) => (r || document).querySelector(s);
  const qsa = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

  function lerDado(chave, padrao) {
    try {
      const bruto = localStorage.getItem(chave);
      return bruto ? JSON.parse(bruto) : padrao;
    } catch {
      return padrao;
    }
  }
  function salvarDado(chave, valor) {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch {}
  }

  const CHAVE_ANDAMENTO = "py:desafio-andamento";

  function estaEmAndamento() {
    return lerDado(CHAVE_ANDAMENTO, false) === true;
  }

  function marcarEmAndamento(valor) {
    salvarDado(CHAVE_ANDAMENTO, !!valor);
  }

  const perfil = lerDado("py:perfil", null);
  const apelidoNoTopo = qs("#perfil-apelido");
  const avatarNoTopo = qs("#avatar-icone");
  if (apelidoNoTopo && perfil && perfil.apelido) apelidoNoTopo.textContent = perfil.apelido;
  if (avatarNoTopo && perfil && perfil.avatar) avatarNoTopo.textContent = perfil.avatar;

  const desafios = qsa(".desafio");
  if (!desafios.length) return;

  const total = desafios.length;
  const contador = qs("#desafio-contador");
  const painelResultado = qs("#resultado-final");
  const notaValor = qs("#nota-valor");
  const notaTexto = qs("#nota-texto");
  const blocoAprovado = qs("#resultado-aprovado");
  const blocoRefazer = qs("#resultado-refazer");
  const certApelido = qs("#cert-apelido");
  const certData = qs("#cert-data");
  const certCarga = qs("#cert-carga");
  const botaoConferir = qs("#botao-conferir");
  const areaConferir = qs("#acoes-prova");
  const dialogoFaltando = qs("#dialogo-faltando");
  const textoFaltando = qs("#texto-faltando");
  const listaFaltando = qs("#lista-faltando");
  const botaoFecharFaltando = qs("#fechar-faltando");
  const botaoImprimirCertificado = qs("#botao-imprimir-certificado");

  let finalizado = false;

  function selecionadaDe(desafio) {
    return qs('.opcao[data-estado="selecionada"]', desafio);
  }

  function respondidas() {
    return desafios.filter((d) => !!selecionadaDe(d)).length;
  }

  function atualizarContador() {
    if (contador) {
      if (finalizado) {
        contador.textContent = total + " de " + total + " questões conferidas";
      } else {
        contador.textContent = respondidas() + " de " + total + " questões selecionadas";
      }
    }
  }

  function textoDe(desafio, classe) {
    const el = qs("." + classe, desafio);
    return el ? el.textContent.trim().replace(/\s+/g, " ") : "";
  }

  function mostrarRetorno(desafio, tipo, texto) {
    const caixa = qs(".retorno", desafio);
    if (!caixa) return;
    caixa.hidden = false;
    caixa.dataset.tipo = tipo;
    caixa.textContent = texto;
  }

  function prepararEscolha(desafio) {
    const opcoes = qsa(".opcao", desafio);
    opcoes.forEach((opcao) => {
      opcao.addEventListener("click", () => {
        if (finalizado) return;
        opcoes.forEach((o) => { delete o.dataset.estado; });
        opcao.dataset.estado = "selecionada";
        atualizarContador();
      });
    });
  }

  function faltando() {
    return desafios.filter((d) => !selecionadaDe(d)).map((d) => Number(d.dataset.numero));
  }

  function abrirFaltando(numeros) {
    if (textoFaltando) {
      if (numeros.length === 1) {
        textoFaltando.textContent = "Ainda falta responder a questão " + numeros[0] + ".";
      } else {
        const ultima = numeros[numeros.length - 1];
        const primeiras = numeros.slice(0, -1).join(", ");
        textoFaltando.textContent = "Ainda faltam responder as questões " + primeiras + " e " + ultima + ".";
      }
    }
    if (listaFaltando) {
      listaFaltando.textContent = "Faltando: " + numeros.map((n) => "Questão " + n).join(", ") + ".";
    }
    if (dialogoFaltando && typeof dialogoFaltando.showModal === "function") {
      dialogoFaltando.showModal();
    } else if (dialogoFaltando) {
      dialogoFaltando.setAttribute("open", "");
    }
  }

  function letraDaOpcao(opcao) {
    const el = opcao ? qs(".opcao-letra", opcao) : null;
    return el ? el.textContent.trim() : "";
  }

  function opcaoPorLetra(desafio, letra) {
    return qsa(".opcao", desafio).find((o) => letraDaOpcao(o) === letra) || null;
  }

  function revelarGabarito() {
    desafios.forEach((desafio) => {
      const correta = qs('.opcao[data-correta="true"]', desafio);
      const escolhida = selecionadaDe(desafio);
      const acertou = escolhida === correta;

      desafio.dataset.resolvido = "true";
      desafio.dataset.acertou = acertou ? "true" : "false";
      desafio.dataset.escolhida = letraDaOpcao(escolhida);

      qsa(".opcao", desafio).forEach((o) => { o.disabled = true; delete o.dataset.estado; });

      if (acertou) {
        if (escolhida) escolhida.dataset.estado = "certa";
        mostrarRetorno(desafio, "acerto", "Muito bem! " + textoDe(desafio, "explicacao"));
      } else {
        if (escolhida) escolhida.dataset.estado = "errada";
        if (correta) correta.dataset.estado = "certa";
        const letra = letraDaOpcao(correta);
        mostrarRetorno(
          desafio,
          "correcao",
          "Resposta certa: alternativa " + letra + ". " + textoDe(desafio, "explicacao")
        );
      }
    });
  }

  function formatarData(iso) {
    const d = new Date(iso);
    const pad = (n) => String(n).padStart(2, "0");
    return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear();
  }

  function mostrarResultado(dados, rolar) {
    const nota = dados.nota;
    const acertos = dados.acertos;
    const aprovado = dados.resultado === "aprovado";
    const apelido = dados.apelido || (perfil && perfil.apelido) || "visitante";
    const dataCurta = dados.data ? formatarData(dados.data) : "";
    document.title = aprovado
      ? "Certificado - Py: de Volta ao Lar - " + apelido
      : "Desafio - Py: de Volta ao Lar";

    if (notaValor) notaValor.textContent = String(nota) + "%";
    if (notaTexto) {
      notaTexto.textContent = "Você acertou " + acertos + " de " + total + " questões.";
    }

    if (aprovado) {
      if (blocoAprovado) blocoAprovado.hidden = false;
      if (blocoRefazer) blocoRefazer.hidden = true;
      if (certApelido) certApelido.textContent = apelido;
      if (certData) certData.textContent = dataCurta;
      if (certCarga) certCarga.textContent = (dados.certificado && dados.certificado.cargaHoraria) || "2 horas";
    } else {
      if (blocoAprovado) blocoAprovado.hidden = true;
      if (blocoRefazer) blocoRefazer.hidden = false;
    }

    if (painelResultado) painelResultado.hidden = false;
    if (areaConferir) areaConferir.hidden = true;
    if (botaoConferir) botaoConferir.disabled = true;

    if (rolar && painelResultado && typeof painelResultado.scrollIntoView === "function") {
      painelResultado.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }

  function concluir() {
    if (finalizado) return;
    const numerosFaltando = faltando();
    if (numerosFaltando.length) {
      abrirFaltando(numerosFaltando);
      return;
    }

    finalizado = true;
    revelarGabarito();

    const acertos = desafios.filter((d) => d.dataset.acertou === "true").length;
    const nota = acertos * 10;
    const aprovado = acertos >= 7;
    const agora = new Date();
    const iso = agora.toISOString();
    const dataLocal = agora.toLocaleDateString("pt-BR");
    const apelido = (perfil && perfil.apelido) || "visitante";

    const dados = {
      apelido: apelido,
      data: iso,
      dataLocal: dataLocal,
      atividade: "Desafio",
      tentativa: 1,
      desafios: desafios.map((d) => ({
        numero: Number(d.dataset.numero || 0),
        tentativas: 1,
        acertou: d.dataset.acertou === "true",
        escolhida: d.dataset.escolhida || "",
      })),
      acertos: acertos,
      total: total,
      nota: nota,
      resultado: aprovado ? "aprovado" : "refazer",
      certificado: aprovado ? { emitido: true, data: iso, dataLocal: dataLocal, cargaHoraria: "2 horas" } : { emitido: false },
    };

    const salvoRegistro = lerDado("py:registro", []);
    const registro = Array.isArray(salvoRegistro) ? salvoRegistro : [];
    dados.tentativa = registro.filter((r) => (r.atividade === "Desafio final" || r.atividade === "Desafio")).length + 1;
    registro.push(dados);
    salvarDado("py:registro", registro);

    if (aprovado) {
      const salvo = lerDado("py:progresso", []);
      const progresso = Array.isArray(salvo) ? salvo : [];
      if (progresso.indexOf("final") === -1) {
        progresso.push("final");
        salvarDado("py:progresso", progresso);
      }
    }

    marcarEmAndamento(false);
    mostrarResultado(dados, true);
    atualizarContador();
  }

  function limparDesafio(desafio) {
    desafio.dataset.resolvido = "false";
    desafio.dataset.acertou = "false";
    delete desafio.dataset.escolhida;
    const caixa = qs(".retorno", desafio);
    if (caixa) {
      caixa.hidden = true;
      caixa.textContent = "";
      delete caixa.dataset.tipo;
    }
    qsa(".opcao", desafio).forEach((o) => {
      o.disabled = false;
      delete o.dataset.estado;
    });
  }

  function refazer() {
    marcarEmAndamento(true);
    desafios.forEach(limparDesafio);
    finalizado = false;
    document.title = "Desafio - Py: de Volta ao Lar";
    if (botaoConferir) botaoConferir.disabled = false;
    if (areaConferir) areaConferir.hidden = false;
    if (painelResultado) painelResultado.hidden = true;
    if (blocoAprovado) blocoAprovado.hidden = true;
    if (blocoRefazer) blocoRefazer.hidden = true;
    atualizarContador();
    const primeira = desafios[0];
    if (primeira && typeof primeira.scrollIntoView === "function") {
      primeira.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }

  function restaurarUltimo() {
    if (estaEmAndamento()) return false;

    const salvoRegistro = lerDado("py:registro", []);
    const registro = Array.isArray(salvoRegistro) ? salvoRegistro : [];
    const ultimos = registro.filter((r) => (r.atividade === "Desafio final" || r.atividade === "Desafio") && typeof r.nota === "number");
    const ultimo = ultimos[ultimos.length - 1];
    if (!ultimo || !Array.isArray(ultimo.desafios)) return false;

    finalizado = true;
    desafios.forEach((desafio) => {
      const numero = Number(desafio.dataset.numero || 0);
      const salvo = ultimo.desafios.find((d) => Number(d.numero) === numero);
      const correta = qs('.opcao[data-correta="true"]', desafio);
      const escolhida = salvo ? opcaoPorLetra(desafio, salvo.escolhida) : null;
      const acertou = !!(escolhida && correta && escolhida === correta);

      desafio.dataset.resolvido = "true";
      desafio.dataset.acertou = acertou ? "true" : "false";
      desafio.dataset.escolhida = salvo ? (salvo.escolhida || "") : "";

      qsa(".opcao", desafio).forEach((o) => { o.disabled = true; delete o.dataset.estado; });

      if (acertou) {
        if (escolhida) escolhida.dataset.estado = "certa";
        mostrarRetorno(desafio, "acerto", "Muito bem! " + textoDe(desafio, "explicacao"));
      } else {
        if (escolhida) escolhida.dataset.estado = "errada";
        if (correta) correta.dataset.estado = "certa";
        const letra = letraDaOpcao(correta);
        mostrarRetorno(
          desafio,
          "correcao",
          "Resposta certa: alternativa " + letra + ". " + textoDe(desafio, "explicacao")
        );
      }
    });

    mostrarResultado(ultimo, false);
    atualizarContador();
    return true;
  }

  if (botaoConferir) botaoConferir.addEventListener("click", concluir);
  if (botaoImprimirCertificado) {
    botaoImprimirCertificado.addEventListener("click", () => {
      const apelido = (perfil && typeof perfil.apelido === "string" && perfil.apelido.trim()) ? perfil.apelido.trim() : "visitante";
      document.title = "Certificado - Py: de Volta ao Lar - " + apelido;
      if (typeof window.print === "function") window.print();
    });
  }
  qsa("[data-acao='refazer']").forEach((botao) => botao.addEventListener("click", refazer));
  if (botaoFecharFaltando && dialogoFaltando) {
    botaoFecharFaltando.addEventListener("click", () => dialogoFaltando.close());
  }

  desafios.forEach(prepararEscolha);
  if (!restaurarUltimo()) {
    atualizarContador();
  }
})();
