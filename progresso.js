/* =========================================================
   Página "Minha jornada".
   Lê py:perfil, py:progresso e py:registro (localStorage) e
   monta um resumo + tabela para evidência/registro em PDF.
   ========================================================= */
(function () {
  "use strict";

  const qs = (s, r) => (r || document).querySelector(s);

  function lerDado(chave, padrao) {
    try {
      const bruto = localStorage.getItem(chave);
      return bruto ? JSON.parse(bruto) : padrao;
    } catch {
      return padrao;
    }
  }

  function texto(v, fallback) {
    return typeof v === "string" && v.trim() ? v : fallback;
  }

  function formatarData(iso, local) {
    if (typeof iso === "string" && iso) {
      const d = new Date(iso);
      if (!Number.isNaN(d.getTime())) {
        const pad = (n) => String(n).padStart(2, "0");
        return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear();
      }
    }
    if (typeof local === "string" && local.trim()) {
      const soData = local.split(",")[0].trim();
      return soData || local;
    }
    return "Sem data";
  }

  function escapar(textoBruto) {
    return String(textoBruto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const perfil = lerDado("py:perfil", null);
  const progressoSalvo = lerDado("py:progresso", []);
  const registroSalvo = lerDado("py:registro", []);
  const progresso = Array.isArray(progressoSalvo) ? progressoSalvo : [];
  const registro = Array.isArray(registroSalvo) ? registroSalvo : [];

  const apelido = texto(perfil && perfil.apelido, "visitante");
  const avatar = texto(perfil && perfil.avatar, "🐍");

  document.title = "Minha jornada - Py: de Volta ao Lar - " + apelido;

  const apelidoNoTopo = qs("#perfil-apelido");
  const avatarNoTopo = qs("#avatar-icone");
  if (apelidoNoTopo) apelidoNoTopo.textContent = apelido;
  if (avatarNoTopo) avatarNoTopo.textContent = avatar;

  const aulasConcluidas = [1, 2, 3, 4, 5].filter((n) => progresso.indexOf(n) !== -1).length;
  const registrosFinal = registro.filter((r) => r && (r.atividade === "Desafio final" || r.atividade === "Desafio"));
  const ultimoFinal = registrosFinal[registrosFinal.length - 1];

  const resumoApelido = qs("#resumo-apelido");
  const resumoAulas = qs("#resumo-aulas");
  const resumoFinal = qs("#resumo-final");
  const resumoAtualizacao = qs("#resumo-atualizacao");

  if (resumoApelido) resumoApelido.textContent = apelido;
  if (resumoAulas) resumoAulas.textContent = aulasConcluidas + " de 5";

  if (resumoFinal) {
    if (ultimoFinal && typeof ultimoFinal.nota === "number") {
      const situacao = ultimoFinal.resultado === "aprovado" ? "aprovado" : "refazer";
      resumoFinal.textContent = ultimoFinal.nota + "% (" + situacao + ")";
    } else {
      resumoFinal.textContent = "Não realizado";
    }
  }

  const ultimoRegistro = registro[registro.length - 1];
  if (resumoAtualizacao) {
    resumoAtualizacao.textContent = ultimoRegistro ? formatarData(ultimoRegistro.data, ultimoRegistro.dataLocal) : "Sem registros";
  }

  const corpo = qs("#tabela-corpo");
  const vazio = qs("#registro-vazio");

  function detalhesDoRegistro(item) {
    if (!item || typeof item !== "object") return "";
    if ((item.atividade === "Desafio final" || item.atividade === "Desafio")) {
      const partes = [];
      if (typeof item.nota === "number") partes.push("Nota: " + item.nota + "%");
      if (typeof item.acertos === "number" && typeof item.total === "number") partes.push("Acertos: " + item.acertos + "/" + item.total);
      if (typeof item.tentativa === "number") partes.push("Tentativa: " + item.tentativa);
      if (item.certificado && item.certificado.emitido) partes.push("Certificado emitido");
      return partes.join(" | ");
    }
    const partes = [];
    if (typeof item.acertos === "number" && typeof item.total === "number") partes.push("Acertos: " + item.acertos + "/" + item.total);
    if (Array.isArray(item.desafios)) {
      const tentativas = item.desafios.map((d) => d && typeof d.tentativas === "number" ? d.tentativas : 1);
      const maxTentativas = tentativas.length ? Math.max.apply(null, tentativas) : 1;
      if (maxTentativas > 1) partes.push("Maior nº de tentativas em um desafio: " + maxTentativas);
    }
    return partes.join(" | ");
  }

  function resultadoDoRegistro(item) {
    if (!item || typeof item !== "object") return "Sem resultado";
    if ((item.atividade === "Desafio final" || item.atividade === "Desafio")) {
      if (item.resultado === "aprovado") return "Aprovado";
      if (item.resultado === "refazer") return "Abaixo de 70% (refazer)";
      return "Concluído";
    }
    if (item.resultado === "concluida") return "Concluída";
    return "Concluído";
  }

  if (corpo) {
    if (!registro.length) {
      if (vazio) vazio.hidden = false;
    } else {
      const linhas = registro.slice().reverse().map((item) => {
        const data = formatarData(item.data, item.dataLocal);
        const apelidoItem = texto(item.apelido, apelido);
        const atividadeBruta = texto(item.atividade, "Atividade");
        const atividade = atividadeBruta === "Desafio final" ? "Desafio" : atividadeBruta;
        const resultado = resultadoDoRegistro(item);
        const detalhes = detalhesDoRegistro(item);
        return "<tr>" +
          "<td>" + escapar(data) + "</td>" +
          "<td>" + escapar(apelidoItem) + "</td>" +
          "<td>" + escapar(atividade) + "</td>" +
          "<td>" + escapar(resultado) + "</td>" +
          "<td>" + escapar(detalhes || "-") + "</td>" +
          "</tr>";
      });
      corpo.innerHTML = linhas.join("");
      if (vazio) vazio.hidden = true;
    }
  }

  const botaoPdf = qs("#botao-pdf");
  if (botaoPdf) {
    botaoPdf.addEventListener("click", () => {
      if (typeof window.print === "function") window.print();
    });
  }

  const botaoRedefinir = qs("#botao-redefinir");
  const dialogoRedefinir = qs("#dialogo-redefinir");
  const cancelarRedefinir = qs("#cancelar-redefinir");
  const confirmarRedefinir = qs("#confirmar-redefinir");

  function abrirDialogoRedefinir() {
    if (dialogoRedefinir && typeof dialogoRedefinir.showModal === "function") {
      dialogoRedefinir.showModal();
    } else if (dialogoRedefinir) {
      dialogoRedefinir.setAttribute("open", "");
    }
  }

  function fecharDialogoRedefinir() {
    if (dialogoRedefinir && typeof dialogoRedefinir.close === "function") {
      dialogoRedefinir.close();
    } else if (dialogoRedefinir) {
      dialogoRedefinir.removeAttribute("open");
    }
  }

  function limparDadosDoCurso() {
    const chaves = ["py:perfil", "py:progresso", "py:registro", "py:desafio-andamento"];
    chaves.forEach((chave) => {
      try { localStorage.removeItem(chave); } catch {}
    });
  }

  if (botaoRedefinir) {
    botaoRedefinir.addEventListener("click", abrirDialogoRedefinir);
  }
  if (cancelarRedefinir) {
    cancelarRedefinir.addEventListener("click", fecharDialogoRedefinir);
  }
  if (confirmarRedefinir) {
    confirmarRedefinir.addEventListener("click", () => {
      limparDadosDoCurso();
      window.location.href = "minha-jornada.html";
    });
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get("pdf") === "1") {
    params.delete("pdf");
    const novaBusca = params.toString();
    const novaUrl = window.location.pathname + (novaBusca ? "?" + novaBusca : "") + window.location.hash;
    if (window.history && typeof window.history.replaceState === "function") {
      window.history.replaceState({}, "", novaUrl);
    }
    window.setTimeout(() => {
      if (typeof window.print === "function") window.print();
    }, 250);
  }
})();
