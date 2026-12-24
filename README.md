# Cuca Legal Júnior — Cartas Interativas

Jogo de perguntas e respostas no navegador. O jogador escolhe um monte de cartas, cada um com um nível de dificuldade, e recebe uma carta com uma pergunta de cada tema. Depois de ler as perguntas, ele vira a carta para conferir as respostas.

Não tem dependências nem etapa de build: é um site estático que roda abrindo o `index.html`.

## Demonstração

Abra o `index.html` no navegador. Para uma prévia com servidor local, você pode usar qualquer servidor estático, por exemplo:

```bash
python3 -m http.server 8000
```

e acessar `http://localhost:8000`.

## Como jogar

1. Clique em um dos montes (ou use Tab + Enter/Espaço para selecionar).
2. Uma carta aparece com **uma pergunta por tema**.
3. Clique em **Respostas** para virar a carta e ver as respostas.
4. Clique em **Próxima** para sortear outra carta do mesmo nível, ou **Fechar** para voltar.

### Níveis

| Monte | Descrição |
|---|---|
| Novato | Fácil |
| Sabichão | Médio |
| Fera | Difícil |
| Aleatório | Cada carta sorteia um dos três níveis acima |

### Temas

Cada carta tem uma pergunta de cada um dos sete temas:

| Letra | Tema |
|---|---|
| A | Atualidades |
| C | Ciências |
| E | Esportes |
| H | História |
| G | Geografia |
| P | Português |
| T | Tema Livre |

### Atalhos de teclado

| Tecla | Ação |
|---|---|
| `Esc` | Fechar a carta |
| `→` ou `n` | Próxima carta |
| `f` | Virar a carta (pergunta ↔ resposta) |

Clicar fora da carta também fecha o overlay.

## Estrutura do projeto

```
.
├── index.html        # Estrutura da página (pilhas, carta e contadores)
├── css/
│   └── styles.css    # Todo o visual, incluindo animações e responsividade
├── js/
│   └── app.js        # Lógica do jogo: sorteio, virar a carta, contadores e teclado
└── data/
    ├── novato.js     # Perguntas do nível Novato
    ├── sabichao.js   # Perguntas do nível Sabichão
    └── fera.js       # Perguntas do nível Fera
```

A ordem dos `<script>` no `index.html` importa: os arquivos de `data/` precisam ser carregados antes de `js/app.js`.

## Formato das perguntas

Cada arquivo de dados define uma constante global (`NOVATO`, `SABICHAO` ou `FERA`) com uma lista de perguntas por tema:

```js
const NOVATO = {
  A: [
    { p: "Qual é o nome do cachorro de 'Up - Altas Aventuras'?", r: "Dug" },
    // ...
  ],
  C: [ /* ... */ ],
  E: [ /* ... */ ],
  H: [ /* ... */ ],
  G: [ /* ... */ ],
  P: [ /* ... */ ],
  T: [ /* ... */ ],
};
```

- `p`: o texto da pergunta.
- `r`: a resposta.

Para adicionar perguntas, basta incluir novos objetos `{ p, r }` na lista do tema correspondente. Não é preciso mudar o código: o sorteio usa o tamanho de cada lista. Quando todas as perguntas de um tema de um nível já tiverem saído, a lista é reiniciada, então as perguntas voltam a aparecer.

## Como funciona

- O sorteio não repete perguntas dentro do mesmo tema e nível até esgotar a lista.
- Os contadores de cada monte mostram quantas cartas foram tiradas nesta sessão.
- Se o texto de uma carta for longo demais para o tamanho da tela, a fonte é reduzida automaticamente para caber sem rolagem.

## Tecnologias

- HTML5, CSS3 (3D transforms, `:has()`, `color-mix()`) e JavaScript puro.
- Fontes **Baloo 2** e **Nunito** carregadas do Google Fonts. Sem conexão, o texto usa uma fonte do sistema.

## Limitações conhecidas

- Os contadores zeram ao recarregar a página.
- Em telas muito baixas (por volta de 700px de altura), perguntas muito longas podem ficar com texto pequeno.
- Os textos de `data/` estão em português e são inseridos com `innerHTML`, então não aceite dados de fontes não confiáveis sem escapar o conteúdo.

## Licença

A definir.