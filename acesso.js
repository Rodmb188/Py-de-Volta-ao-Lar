/* =========================================================
   Controle de acesso simples (cliente).

   Regras:
   - apelido "py-admin" (sem diferenciar maiúsculas/minúsculas)
     libera tudo para testes.
   - sem admin: aula 1 liberada; aula N exige aula N-1 concluída;
     Desafio exige as 5 aulas concluídas.
   - DESAFIO_SEMPRE_LIBERADO em script.js não afeta este arquivo;
     aqui o padrão é bloqueado, exceto admin.
   ========================================================= */
(function () {
  "use strict";

  const APELIDO_ADMIN = "py-admin";
  const DESAFIO_SEMPRE_LIBERADO = false; /* mantenha igual ao script.js */
  const CHAVE_PERFIL = "py:perfil";
  const CHAVE_PROGRESSO = "py:progresso";
  const AULAS = [1, 2, 3, 4, 5];

  function ler(chave, padrao) {
    try {
      const bruto = localStorage.getItem(chave);
      return bruto ? JSON.parse(bruto) : padrao;
    } catch {
      return padrao;
    }
  }

  function apelidoAtual() {
    const p = ler(CHAVE_PERFIL, null);
    return p && typeof p.apelido === "string" ? p.apelido : "";
  }

  function ehAdmin() {
    return apelidoAtual().trim().toLowerCase() === APELIDO_ADMIN;
  }

  function aulasConcluidas() {
    const salvas = ler(CHAVE_PROGRESSO, []);
    return Array.isArray(salvas) ? salvas.filter((n) => AULAS.includes(n)) : [];
  }

  function aulaLiberada(numero) {
    if (ehAdmin()) return true;
    if (numero <= 1) return true;
    return aulasConcluidas().includes(numero - 1);
  }

  function desafioLiberado() {
    if (DESAFIO_SEMPRE_LIBERADO || ehAdmin()) return true;
    return AULAS.every((n) => aulasConcluidas().includes(n));
  }

  function destinoBloqueio() {
    const concluidas = aulasConcluidas();
    const proxima = AULAS.find((n) => !concluidas.includes(n));
    return proxima ? "aula-" + proxima + ".html" : "index.html";
  }

  function arquivoAtual() {
    const caminho = window.location.pathname || "";
    const parte = caminho.split("/").pop();
    return parte || "index.html";
  }

  function checarPaginaAtual() {
    const arquivo = arquivoAtual();
    const mAula = arquivo.match(/^aula-?([1-5])\.html$/);
    if (mAula) {
      const numero = Number(mAula[1]);
      if (!aulaLiberada(numero)) {
        window.location.replace(destinoBloqueio());
        return false;
      }
      return true;
    }
    if (arquivo === "desafio.html") {
      if (!desafioLiberado()) {
        window.location.replace(destinoBloqueio());
        return false;
      }
      return true;
    }
    return true;
  }

  function aplicarBloqueiosNoMenu() {
    const concluidas = aulasConcluidas();
    const admin = ehAdmin();
    const totalConcluidas = AULAS.filter((n) => concluidas.includes(n)).length;

    document.querySelectorAll('a[href]').forEach((link) => {
      const href = link.getAttribute("href") || "";
      const mAula = href.match(/^aula-?([1-5])\.html$/);
      if (mAula) {
        const numero = Number(mAula[1]);
        const liberada = admin || numero <= 1 || concluidas.includes(numero - 1);
        marcarLink(link, liberada, liberada ? "" : "Conclua a aula anterior para abrir esta aula.");
        return;
      }
      if (href === "desafio.html") {
        const liberado = DESAFIO_SEMPRE_LIBERADO || admin || totalConcluidas === AULAS.length;
        marcarLink(link, liberado, liberado ? "" : "Conclua as 5 aulas para abrir o Desafio.");
      }
    });
  }

  function marcarLink(link, liberado, mensagem) {
    if (liberado) {
      link.classList.remove("bloqueado");
      link.removeAttribute("aria-disabled");
      link.removeAttribute("tabindex");
      link.removeAttribute("data-bloqueio-msg");
      return;
    }
    link.classList.add("bloqueado");
    link.setAttribute("aria-disabled", "true");
    link.setAttribute("tabindex", "-1");
    if (mensagem) link.dataset.bloqueioMsg = mensagem;
  }

  function avisar(mensagem) {
    let el = document.getElementById("aviso-acesso");
    if (!el) {
      el = document.createElement("p");
      el.id = "aviso-acesso";
      el.className = "aviso-acesso";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = mensagem;
    el.hidden = false;
    clearTimeout(el._timer);
    el._timer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  document.addEventListener("click", (evento) => {
    const link = evento.target.closest("a[data-bloqueio-msg]");
    if (!link) return;
    if (link.getAttribute("aria-disabled") !== "true") return;
    evento.preventDefault();
    avisar(link.dataset.bloqueioMsg || "Este conteúdo ainda está bloqueado.");
  });

  // executa cedo
  checarPaginaAtual();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", aplicarBloqueiosNoMenu);
  } else {
    aplicarBloqueiosNoMenu();
  }
  document.addEventListener("py:perfil-atualizado", aplicarBloqueiosNoMenu);
  document.addEventListener("py:progresso-atualizado", aplicarBloqueiosNoMenu);
})();
