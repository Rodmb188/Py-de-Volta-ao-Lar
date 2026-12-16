# Py: de Volta ao Lar

Site educativo do projeto extensionista **Curso de Introdução à Lógica de Programação**, da UNINTER.

A proposta é ensinar lógica de programação e Python básico para crianças de 10 a 14 anos por meio de uma aventura: a **Py**, uma cobrinha verde e curiosa, se perdeu na floresta e precisa da ajuda do aluno para voltar para a toca.

## Objetivo

Oferecer uma experiência simples, visual e interativa para introduzir conceitos iniciais de programação, sem exigir digitação de código nos exercícios.

## Conteúdo

O site possui 5 aulas + 1 Desafio:

1. **Aula 1 - Sequência e primeiro programa**
2. **Aula 2 - Variáveis: guardando informações**
3. **Aula 3 - Decisão: se / senão e indentação**
4. **Aula 4 - Repetição: laços**
5. **Aula 5 - Funções e revisão**
6. **Desafio** (2 questões por aula, total de 10)

## Como funciona

- O aluno escolhe um **apelido** e um **avatar** (salvos no navegador).
- A navegação acontece pelo menu e pelo **mapa do caminho** na página inicial.
- As aulas têm exercícios interativos por clique/toque (sem digitação).
- O progresso das aulas e os registros ficam salvos no `localStorage` do navegador.
- A página **Minha jornada** mostra um resumo e a tabela de registros, com opção de **Salvar em PDF** (impressão do navegador).
- O Desafio mostra a nota ao final, permite refazer e, com 70% ou mais, exibe e permite imprimir o certificado de participação.

## Progresso e acesso

No modo normal (`DESAFIO_SEMPRE_LIBERADO = false` em `script.js`):

- A Aula 1 fica liberada.
- Cada aula seguinte só é liberada após concluir a aula anterior.
- O Desafio só é liberado após concluir as 5 aulas.

Para testes, existe o apelido especial **`py-admin`**: ele libera aulas e Desafio sem bloqueio (útil para revisão/desenvolvimento).

## Registro e privacidade

- São guardados apenas: apelido, avatar, progresso, data, atividade, tentativas, acertos e resultado.
- No histórico das aulas, `acertou` registra o acerto real e `concluiuAposCorrecao` indica quando a criança avançou depois de receber a explicação.
- Não são coletados nome completo, e-mail, telefone, endereço, foto ou gravação.
- Os dados ficam apenas no navegador/dispositivo usado.
- Na página **Minha jornada** é possível salvar o progresso em PDF e também **redefinir o progresso** deste navegador (útil para outra criança usar o mesmo computador).

## Estrutura do projeto

```text
.
├── index.html        # Página inicial (mapa e perfil)
├── aula-1.html        # Aula 1
├── aula-2.html        # Aula 2
├── aula-3.html        # Aula 3
├── aula-4.html        # Aula 4
├── aula-5.html        # Aula 5
├── desafio.html        # Desafio
├── minha-jornada.html    # Minha jornada (registros/PDF/redefinição)
├── style.css         # Estilos
├── script.js         # Lógica da home/mapa/perfil
├── acesso.js         # Bloqueio de progresso e acesso por apelido admin
├── menu.js           # Menu/submenu
├── aula.js           # Motor das aulas
├── prova.js          # Motor do Desafio
├── progresso.js      # Página Minha jornada
└── documentos/       # Materiais de apoio
```

## Acesso

Projeto publicado em: https://rodmb188.github.io/Py-de-Volta-ao-Lar/
