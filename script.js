/* =========================================================
   Py: de Volta ao Lar — script da página inicial

   O que este arquivo faz (em ordem):
   1. Lê e salva o perfil (apelido + avatar) no próprio navegador
   2. Abre e fecha o submenu "Aulas"
   3. Expande e recolhe o mapa
   4. Pinta os checkpoints de acordo com o progresso
   ========================================================= */

/* ---------- 0. Ajustes rápidos ---------- */

/* As atividades das aulas ainda não existem, então NINGUÉM consegue
   concluir as 5 aulas. Com esta constante em true, o Desafio final
   fica liberado para você testar o site.
   Quando as atividades estiverem prontas, troque para false. */
const DESAFIO_SEMPRE_LIBERADO = true;

const CHAVE_PERFIL = "py:perfil";
const CHAVE_PROGRESSO = "py:progresso";
const AULAS = [1, 2, 3, 4, 5];

/* ---------- 1. Utilidades ---------- */

const $ = (seletor) => document.querySelector(seletor);
const $$ = (seletor) => Array.from(document.querySelectorAll(seletor));

/* localStorage pode falhar (navegação privada, por exemplo),
   por isso tudo passa por try/catch. */
function ler(chave, padrao) {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto ? JSON.parse(bruto) : padrao;
  } catch {
    return padrao;
  }
}

function salvar(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* sem armazenamento: o site continua funcionando, só não lembra */
  }
}

/* ---------- 2. Perfil (apelido + avatar) ---------- */

const dialogo = $("#dialogo-perfil");
const campoApelido = $("#campo-apelido");
const botaoPerfil = $("#botao-perfil");

let perfil = ler(CHAVE_PERFIL, null);
let avatarEscolhido = (perfil && perfil.avatar) || "\u{1F40D}";

function pintarPerfil() {
  const apelido = perfil && perfil.apelido ? perfil.apelido : "";
  $("#perfil-apelido").textContent = apelido || "visitante";
  $("#avatar-icone").textContent = avatarEscolhido;

  $$(".avatar-opcao").forEach((botao) => {
    botao.setAttribute("aria-pressed", String(botao.dataset.avatar === avatarEscolhido));
  });
}

function abrirDialogo() {
  campoApelido.value = perfil ? perfil.apelido : "";
  pintarPerfil();
  dialogo.showModal();
  campoApelido.focus();
  campoApelido.select();
}

botaoPerfil.addEventListener("click", abrirDialogo);

$$(".avatar-opcao").forEach((botao) => {
  botao.addEventListener("click", () => {
    avatarEscolhido = botao.dataset.avatar;
    pintarPerfil();
  });
});

$("#form-perfil").addEventListener("submit", (evento) => {
  evento.preventDefault();
  const apelido = campoApelido.value.trim().slice(0, 12);
  perfil = { apelido: apelido || "visitante", avatar: avatarEscolhido };
  salvar(CHAVE_PERFIL, perfil);
  pintarPerfil();
  dialogo.close();
});

$("#botao-depois").addEventListener("click", () => {
  /* "Agora não" guarda um perfil de visitante para o convite
     não reaparecer a cada página aberta. */
  if (!perfil) {
    perfil = { apelido: "visitante", avatar: avatarEscolhido };
    salvar(CHAVE_PERFIL, perfil);
  }
  pintarPerfil();
  dialogo.close();
});

pintarPerfil();

/* primeira visita: convida a escolher apelido e avatar */
if (!perfil) {
  abrirDialogo();
}

/* ---------- 3. Submenu "Aulas" ---------- */

const botaoAulas = $("#botao-aulas");

function fecharSubmenu() {
  botaoAulas.setAttribute("aria-expanded", "false");
}

botaoAulas.addEventListener("click", () => {
  const aberto = botaoAulas.getAttribute("aria-expanded") === "true";
  botaoAulas.setAttribute("aria-expanded", String(!aberto));
});

/* clique fora do menu fecha */
document.addEventListener("click", (evento) => {
  if (!evento.target.closest(".menu-item-aulas")) {
    fecharSubmenu();
  }
});

/* Esc fecha (sem atrapalhar o diálogo) */
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    fecharSubmenu();
  }
});

/* ---------- 4. Mapa expansível ---------- */

const mapa = $("#mapa");
const overlay = $("#overlay");
const botaoExpandir = $("#botao-expandir");
let focoAnterior = null;

function aoApertarEsc(evento) {
  if (evento.key === "Escape") {
    fecharMapa();
  }
}

function expandirMapa() {
  if (mapa.classList.contains("expandido")) return;

  focoAnterior = document.activeElement;

  /* FLIP: mede o mapa antes e depois da mudança de posição,
     e anima da posição antiga até a nova. É o que dá a
     sensação de "crescer para todos os lados". */
  const antes = mapa.getBoundingClientRect();
  mapa.classList.add("expandido");
  overlay.hidden = false;
  document.body.classList.add("sem-rolagem");
  const depois = mapa.getBoundingClientRect();

  const semAnimacao = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!semAnimacao && antes.width > 0 && depois.width > 0) {
    mapa.animate(
      [
        {
          transformOrigin: "top left",
          transform:
            "translate(" +
            (antes.left - depois.left) +
            "px, " +
            (antes.top - depois.top) +
            "px) scale(" +
            antes.width / depois.width +
            ", " +
            antes.height / depois.height +
            ")",
        },
        { transformOrigin: "top left", transform: "none" },
      ],
      { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }
    );
  }

  botaoExpandir.textContent = "Fechar mapa";
  botaoExpandir.setAttribute("aria-expanded", "true");
  botaoExpandir.focus();
  document.addEventListener("keydown", aoApertarEsc);
}

function fecharMapa() {
  if (!mapa.classList.contains("expandido")) return;

  mapa.classList.remove("expandido");
  overlay.hidden = true;
  document.body.classList.remove("sem-rolagem");
  botaoExpandir.textContent = "Expandir mapa";
  botaoExpandir.setAttribute("aria-expanded", "false");
  document.removeEventListener("keydown", aoApertarEsc);

  if (focoAnterior) focoAnterior.focus();
}

botaoExpandir.addEventListener("click", () => {
  if (mapa.classList.contains("expandido")) {
    fecharMapa();
  } else {
    expandirMapa();
  }
});

/* clicar no fundo do mapa também expande
   (mas clicar num checkpoint ou no botão não) */
mapa.addEventListener("click", (evento) => {
  if (mapa.classList.contains("expandido")) return;
  if (evento.target.closest("a, button")) return;
  expandirMapa();
});

overlay.addEventListener("click", fecharMapa);

/* ---------- 5. Progresso e estados dos checkpoints ---------- */

const statusAula = {
  concluido: "Concluída",
  atual: "Comece por aqui",
  disponivel: "Abrir aula",
  bloqueado: "Indisponível",
};

const statusDesafio = {
  concluido: "Concluído",
  atual: "Abrir desafio",
  disponivel: "Abrir desafio",
  bloqueado: "Conclua as 5 aulas",
};

/* A situação da Py muda conforme o trecho do caminho já percorrido. */
const textosPy = [
  "A Py está parada na entrada da floresta, sem saber qual caminho seguir. Cada aula ensina um pedacinho de programação que aproxima ela da toca.",
  "A Py já deu o primeiro passo e aprendeu a dar instruções na ordem certa. Agora ela sabe que um programa é uma sequência de comandos.",
  "Com as variáveis, a Py passou a carregar o que encontra pelo caminho: o nome da trilha, a quantidade de frutas, os passos dados.",
  "A Py chegou a uma bifurcação. Agora ela consegue escolher o caminho com se e senão, em vez de seguir sempre em frente.",
  "O caminho tem muitas pedras repetidas. A Py aprendeu a repetir o mesmo comando sem escrever tudo de novo, e avança mais rápido.",
  "A Py enxerga a toca no horizonte. Ela guardou os melhores comandos em funções e agora só precisa juntar tudo no desafio final.",
  "A Py está em casa. Ela atravessou a floresta com sequência, variáveis, decisões, repetições e funções — e você foi com ela.",
];

function pintarProgresso() {
  const salvas = ler(CHAVE_PROGRESSO, []);
  const concluidas = Array.isArray(salvas) ? salvas.filter((n) => AULAS.includes(n)) : [];
  const proxima = AULAS.find((n) => !concluidas.includes(n)) || 0;
  const todasConcluidas = concluidas.length === AULAS.length;

  $$(".checkpoint").forEach((item) => {
    const link = item.querySelector(".checkpoint-link");
    let estado;

    if (item.dataset.tipo === "desafio") {
      const liberado = DESAFIO_SEMPRE_LIBERADO || todasConcluidas;
      if (!liberado) {
        estado = "bloqueado";
      } else {
        estado = todasConcluidas ? "atual" : "disponivel";
      }
    } else {
      const numero = Number(item.dataset.numero);
      if (concluidas.includes(numero)) {
        estado = "concluido";
      } else {
        estado = numero === proxima ? "atual" : "disponivel";
      }
    }

    item.dataset.estado = estado;

    const legenda = item.querySelector(".checkpoint-status");
    legenda.textContent =
      item.dataset.tipo === "desafio" ? statusDesafio[estado] : statusAula[estado];

    if (estado === "bloqueado") {
      link.setAttribute("aria-disabled", "true");
      link.tabIndex = -1;
      link.addEventListener("click", (evento) => evento.preventDefault());
    }
  });

  const trecho = todasConcluidas ? textosPy.length - 1 : concluidas.length;
  $("#py-texto").textContent = textosPy[trecho];
}

pintarProgresso();
