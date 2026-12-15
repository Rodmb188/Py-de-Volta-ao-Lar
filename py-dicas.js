/* =========================================================
   Dicas da Py (botão flutuante).

   - Mostra um botão no canto inferior direito.
   - Ao clicar, abre um balão com uma dica.
   - Cada clique alterna para a próxima dica.
   - Dicas definidas por aula (data-aula) ou pelo Desafio.
   ========================================================= */
(function () {
  "use strict";

  const dicasPorAula = {
    "1": [
      "Dica da Py: o computador lê as instruções de cima para baixo, uma por vez.",
      "Dica da Py: quando usar aspas, confira se elas abriram e fecharam certinho.",
      "Dica da Py: se o resultado saiu estranho, releia a ordem dos comandos."
    ],
    "2": [
      "Dica da Py: uma variável é como uma caixinha que guarda uma informação.",
      "Dica da Py: texto precisa de aspas. Número não precisa.",
      "Dica da Py: quando você guarda um valor novo na mesma variável, o antigo é trocado."
    ],
    "3": [
      "Dica da Py: o if faz uma pergunta. Se a resposta for verdadeira, aquele bloco acontece.",
      "Dica da Py: o espaço no começo da linha mostra qual comando está dentro do if ou do else.",
      "Dica da Py: use == para comparar. Um = sozinho serve para guardar valor."
    ],
    "4": [
      "Dica da Py: um laço repete o mesmo comando sem você precisar escrever tudo de novo.",
      "Dica da Py: quando aparecer range, preste atenção em onde a contagem começa e onde ela para.",
      "Dica da Py: se o número de repetições parecer estranho, releia o range com calma."
    ],
    "5": [
      "Dica da Py: criar uma função é guardar um comando para usar depois.",
      "Dica da Py: depois de criar a função, confira se ela foi chamada pelo nome certo.",
      "Dica da Py: se a função recebe um valor, olhe qual número foi colocado entre parênteses."
    ]
  };

  const dicasDesafio = [
    "Dica da Py: leia a questão com calma antes de responder.",
    "Dica da Py: se bater dúvida, lembre do que você aprendeu nas aulas.",
    "Dica da Py: você pode trocar a alternativa antes de conferir.",
    "Dica da Py: confira se não ficou nenhuma questão sem resposta.",
    "Dica da Py: respire fundo. Você consegue!"
  ];

  function pegarDicas() {
    const aula = document.body.dataset.aula;
    if (aula && dicasPorAula[aula]) return dicasPorAula[aula];
    if (document.body.classList.contains("pagina-prova")) return dicasDesafio;
    return null;
  }

  const dicas = pegarDicas();
  if (!dicas || !dicas.length) return;

  let indice = 0;

  const area = document.createElement("div");
  area.className = "py-ajuda";

  const balao = document.createElement("div");
  balao.className = "py-balao";
  balao.id = "py-balao";
  balao.hidden = true;
  balao.setAttribute("role", "status");
  balao.setAttribute("aria-live", "polite");

  const texto = document.createElement("p");
  texto.className = "py-balao-texto";
  balao.appendChild(texto);

  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "py-botao";
  botao.setAttribute("aria-label", "Ouvir dica da Py");
  botao.setAttribute("aria-expanded", "false");
  botao.setAttribute("aria-controls", "py-balao");
  botao.title = "Dica da Py";
  botao.innerHTML = '<span class="py-botao-avatar" aria-hidden="true">&#128013;</span><span class="py-botao-nome">Py</span>';

  function mostrarDica() {
    texto.textContent = dicas[indice];
    balao.hidden = false;
    botao.setAttribute("aria-expanded", "true");
    indice = (indice + 1) % dicas.length;
  }

  function alternar() {
    if (balao.hidden) {
      mostrarDica();
      return;
    }
    // se já está aberto, mostra a próxima dica
    mostrarDica();
  }

  botao.addEventListener("click", alternar);

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && !balao.hidden) {
      balao.hidden = true;
      botao.setAttribute("aria-expanded", "false");
      botao.focus();
    }
  });

  document.addEventListener("click", (evento) => {
    if (balao.hidden) return;
    if (area.contains(evento.target)) return;
    balao.hidden = true;
    botao.setAttribute("aria-expanded", "false");
  });

  area.appendChild(balao);
  area.appendChild(botao);
  document.body.appendChild(area);
})();
