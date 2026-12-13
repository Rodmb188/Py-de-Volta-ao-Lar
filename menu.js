/* =========================================================
   Menu do topo, usado pela home e por todas as aulas.

   Está dentro de uma função que se executa sozinha (IIFE) para
   não criar variáveis globais. Assim este arquivo pode conviver
   com o script.js sem os nomes brigarem.
   ========================================================= */

(function () {
  "use strict";

  const botao = document.querySelector("#botao-aulas");
  if (!botao) return;

  function fechar() {
    botao.setAttribute("aria-expanded", "false");
  }

  botao.addEventListener("click", () => {
    const aberto = botao.getAttribute("aria-expanded") === "true";
    botao.setAttribute("aria-expanded", String(!aberto));
  });

  /* clique fora do menu fecha */
  document.addEventListener("click", (evento) => {
    if (!evento.target.closest(".menu-item-aulas")) {
      fechar();
    }
  });

  /* Esc fecha */
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") {
      fechar();
    }
  });
})();
