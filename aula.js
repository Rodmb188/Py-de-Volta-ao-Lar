/* =========================================================
   Motor dos desafios das aulas e do desafio final.

   Como funciona: cada bloco <section class="desafio"> traz
   data-tipo="escolha" (botões de alternativa) ou
   data-tipo="ordem" (peças para clicar na sequência certa).
   As respostas certas ficam em data-correta e data-ordem.

   Quando todos os desafios da página são resolvidos, o script:
   - marca a aula como concluída em "py:progresso" (o mapa da home lê isso)
   - grava uma linha em "py:registro" (apelido, data, aula, tentativas, resultado)
   ========================================================= */

(function () {
  "use strict";

  const qs = (seletor, raiz) => (raiz || document).querySelector(seletor);
  const qsa = (seletor, raiz) =>
    Array.prototype.slice.call((raiz || document).querySelectorAll(seletor));

  function lerDado(chave, padrao) {
    try {
      const bruto = localStorage.getItem(chave);
      return bruto ? JSON.parse(bruto) : padrao;
    } catch {
      return padrao;
    }
  }

  function salvarDado(chave, valor) {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch {
      /* sem armazenamento: a aula funciona, só não fica registrada */
    }
  }

  /* ---------- cabeçalho: mostra o apelido salvo na home ---------- */
  const perfil = lerDado("py:perfil", null);
  const apelidoNoTopo = qs("#perfil-apelido");
  const avatarNoTopo = qs("#avatar-icone");

  if (apelidoNoTopo && perfil && perfil.apelido) {
    apelidoNoTopo.textContent = perfil.apelido;
  }
  if (avatarNoTopo && perfil && perfil.avatar) {
    avatarNoTopo.textContent = perfil.avatar;
  }

  /* ---------- preparação geral ---------- */
  const desafios = qsa(".desafio");
  if (!desafios.length) return;

  const aula = document.body.dataset.aula ? Number(document.body.dataset.aula) : 0;
  const total = desafios.length;
  const contador = qs("#desafio-contador");
  const cartaoFinal = qs("#aula-concluida");
  const tentativas = new Map();
  let aulaConcluida = false;

  function resolvidos() {
    return desafios.filter((d) => d.dataset.resolvido === "true").length;
  }

  function atualizarContador() {
    const feitos = resolvidos();
    if (contador) {
      contador.textContent = feitos + " de " + total + " desafios concluídos";
    }
    if (feitos === total) {
      concluirAula();
    }
  }

  function concluirAula() {
    if (aulaConcluida) return;
    aulaConcluida = true;

    if (cartaoFinal) {
      cartaoFinal.hidden = false;
    }
    if (!aula) return;

    /* 1. progresso: destrava o checkpoint no mapa da home */
    const salvo = lerDado("py:progresso", []);
    const progresso = Array.isArray(salvo) ? salvo : [];
    if (progresso.indexOf(aula) === -1) {
      progresso.push(aula);
      salvarDado("py:progresso", progresso);
    }
    document.dispatchEvent(new Event("py:progresso-atualizado"));

    /* fallback direto: desbloqueia links da próxima aula/desafio nesta página */
    function desbloquearLinks(seletor) {
      document.querySelectorAll(seletor).forEach((link) => {
        link.classList.remove("bloqueado");
        link.removeAttribute("aria-disabled");
        link.removeAttribute("tabindex");
        link.removeAttribute("data-bloqueio-msg");
      });
    }
    const proximaAula = aula + 1;
    if (proximaAula <= 5) {
      desbloquearLinks('a[href="aula-' + proximaAula + '.html"]');
    }
    const totalConcluidas = [1, 2, 3, 4, 5].filter((n) => progresso.includes(n)).length;
    if (totalConcluidas === 5) {
      desbloquearLinks('a[href="desafio.html"]');
    }

    /* 2. evidência: uma linha por aula concluída, sem dados pessoais */
    const salvoRegistro = lerDado("py:registro", []);
    const registro = Array.isArray(salvoRegistro) ? salvoRegistro : [];
    registro.push({
      apelido: (perfil && perfil.apelido) || "visitante",
      data: new Date().toISOString(),
      dataLocal: new Date().toLocaleDateString("pt-BR"),
      atividade: "Aula " + aula,
      desafios: desafios.map((d) => ({
        numero: Number(d.dataset.numero || 0),
        tentativas: tentativas.get(d) || 1,
        acertou: d.dataset.acertou === "true",
        concluiuAposCorrecao: d.dataset.acertou === "false",
      })),
      resultado: "concluida",
    });
    salvarDado("py:registro", registro);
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

  function marcarResolvido(desafio, acertou) {
    desafio.dataset.acertou = acertou ? "true" : "false";
    desafio.dataset.resolvido = "true";
    atualizarContador();
  }

  /* Mensagens prontas: o texto das explicações é neutro, e o elogio
     ou o encorajamento é montado aqui, para não repetir em cada desafio. */
  const ELOGIO = "Muito bem! ";
  const CORRECAO_INICIO = "Não foi dessa vez, e não tem problema. ";

  /* Cinco frases curtas, em rodízio. Uma única frase repetida em todos os
     desafios vira paisagem e perde o efeito. O rodízio é fixo (e não
     sorteado) por dois motivos: o sorteio pode repetir a mesma frase em
     desafios seguidos, e o texto deixa de ser previsível para quem testa.
     Somando o deslocamento da aula, o trio de cada aula nunca é igual ao
     da anterior: com só três frases, todas as aulas repetiriam o mesmo. */
  const ENCORAJAMENTOS = [
    "Errar faz parte: cada tentativa ensina alguma coisa.",
    "Siga em frente! A Py continua contando com você.",
    "Leia a explicação com calma e vá para o próximo: você está avançando.",
    "Todo programador começou errando; o que importa é entender o porquê.",
    "Ficou mais claro agora? Então vamos para o próximo desafio.",
  ];

  function encorajamento(desafio) {
    const numero = Number(desafio.dataset.numero || 1);
    /* no desafio final (aula 0) o rodízio começa na primeira frase */
    const deslocamento = aula > 0 ? (aula - 1) * total : 0;
    return ENCORAJAMENTOS[(deslocamento + numero - 1) % ENCORAJAMENTOS.length];
  }

  function mensagemAcerto(desafio) {
    return ELOGIO + textoDe(desafio, "explicacao");
  }

  function mensagemCorrecao(desafio, alternativaCerta) {
    let resposta = "A ordem correta é a que está na tela agora. ";
    if (alternativaCerta) {
      const letra = qs(".opcao-letra", alternativaCerta);
      if (letra) {
        resposta = "A resposta certa é a alternativa " + letra.textContent.trim() + ". ";
      }
    }
    return (
      CORRECAO_INICIO +
      resposta +
      textoDe(desafio, "explicacao") +
      " " +
      encorajamento(desafio)
    );
  }

  function mensagemDica(desafio) {
    return "Quase! " + textoDe(desafio, "dica");
  }

  /* ---------- tipo "escolha" ---------- */
  function prepararEscolha(desafio) {
    const opcoes = qsa(".opcao", desafio);
    const correta = qs('.opcao[data-correta="true"]', desafio);

    opcoes.forEach((opcao) => {
      opcao.addEventListener("click", () => {
        if (desafio.dataset.resolvido === "true") return;

        const acertou = opcao === correta;
        const numero = (tentativas.get(desafio) || 0) + 1;
        tentativas.set(desafio, numero);

        if (acertou) {
          opcao.dataset.estado = "certa";
          opcoes.forEach((o) => {
            o.disabled = true;
          });
          mostrarRetorno(desafio, "acerto", mensagemAcerto(desafio));
          marcarResolvido(desafio, true);
          return;
        }

        /* errou: a alternativa escolhida fica marcada e sai do jogo */
        opcao.dataset.estado = "errada";
        opcao.disabled = true;

        if (numero === 1) {
          mostrarRetorno(desafio, "dica", mensagemDica(desafio));
        } else {
          opcoes.forEach((o) => {
            o.disabled = true;
          });
          if (correta) {
            correta.dataset.estado = "certa";
          }
          mostrarRetorno(desafio, "correcao", mensagemCorrecao(desafio, correta));
          marcarResolvido(desafio, false);
        }
      });
    });
  }

  /* ---------- tipo "ordem" ---------- */
  function prepararOrdem(desafio) {
    const bandeja = qs('[data-papel="bandeja"]', desafio);
    const resposta = qs('[data-papel="resposta"]', desafio);
    const conferir = qs('[data-papel="conferir"]', desafio);
    if (!bandeja || !resposta || !conferir) return;

    const totalPecas = qsa(".peca", bandeja).length;

    function pecasNaResposta() {
      return qsa(".peca", resposta);
    }

    /* O texto é a identidade da peça. A Aula 2 tem duas peças iguais
       (print(macas)), e trocar uma pela outra não muda o programa. */
    function textoDaPeca(peca) {
      return peca.textContent.trim().replace(/\s+/g, " ");
    }

    function atualizarBotao() {
      conferir.disabled = pecasNaResposta().length < totalPecas;
    }

    /* clique move a peça entre a bandeja e a área de resposta */
    desafio.addEventListener("click", (evento) => {
      const peca = evento.target.closest(".peca");
      if (!peca || desafio.dataset.resolvido === "true") return;

      const vazio = qs(".ordem-vazio", resposta);

      if (peca.parentElement === bandeja) {
        if (vazio) vazio.remove();
        resposta.appendChild(peca);
      } else {
        bandeja.appendChild(peca);
      }
      atualizarBotao();
    });

    conferir.addEventListener("click", () => {
      if (desafio.dataset.resolvido === "true") return;

      const pecas = pecasNaResposta();
      /* Compara pelo texto, e não pela posição de cada peça: assim duas
         peças iguais podem ser trocadas sem invalidar a resposta. */
      const esperado = qsa(".peca", desafio)
        .slice()
        .sort((a, b) => Number(a.dataset.ordem) - Number(b.dataset.ordem))
        .map(textoDaPeca);
      const certa =
        pecas.length === totalPecas &&
        pecas.every((peca, indice) => textoDaPeca(peca) === esperado[indice]);

      const numero = (tentativas.get(desafio) || 0) + 1;
      tentativas.set(desafio, numero);

      if (certa) {
        pecas.forEach((peca) => {
          peca.disabled = true;
        });
        conferir.disabled = true;
        mostrarRetorno(desafio, "acerto", mensagemAcerto(desafio));
        marcarResolvido(desafio, true);
        return;
      }

      if (numero === 1) {
        mostrarRetorno(desafio, "dica", mensagemDica(desafio));
        return;
      }

      /* segunda tentativa errada: mostra a ordem correta e encerra */
      pecas
        .sort((a, b) => Number(a.dataset.ordem) - Number(b.dataset.ordem))
        .forEach((peca) => {
          resposta.appendChild(peca);
          peca.disabled = true;
        });
      conferir.disabled = true;
      mostrarRetorno(desafio, "correcao", mensagemCorrecao(desafio, null));
      marcarResolvido(desafio, false);
    });
  }

  desafios.forEach((desafio) => {
    if (desafio.dataset.tipo === "ordem") {
      prepararOrdem(desafio);
    } else {
      prepararEscolha(desafio);
    }
  });

  /* ---------- destaque da seção visível no índice ---------- */
  const indice = qs(".aula-indice");
  const linksSecoes = qsa(".indice-secoes a");
  const secoes = linksSecoes
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);

  if (indice && "IntersectionObserver" in window && secoes.length) {
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (!entrada.isIntersecting) return;
          linksSecoes.forEach((link) => link.removeAttribute("aria-current"));
          const ativo = qs('.indice-secoes a[href="#' + entrada.target.id + '"]', indice);
          if (ativo) ativo.setAttribute("aria-current", "true");
        });
      },
      { rootMargin: "-90px 0px -65% 0px" }
    );

    secoes.forEach((secao) => observador.observe(secao));
  }

  atualizarContador();
})();
