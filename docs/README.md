# Documentação da Solução

O **Arcade Games** é um aplicativo mobile desenvolvido em **React Native (Expo)** com persistência
remota no **Firebase**. Depois de fazer login, o usuário chega a uma tela no estilo de **console de
videogame (emulador)**, onde escolhe o jogo que quer jogar.

O app reúne **7 modos de jogo**:

| Jogo | Modo | Como pontuar | Pontos por vitória |
|---|---|---|---|
| ♟️ Xadrez | Single-player contra a IA | Dar xeque-mate no computador | Fácil +10 · Médio +20 · Difícil +35 |
| ⚔️ Xadrez Online | **Multiplayer por turnos** | Vencer outro jogador | +25 |
| ❓ Quiz | Single-player contra a CPU | Acertar mais perguntas que a CPU | +15 |
| ⭕ Jogo da Velha | Single-player contra a CPU | Fazer 3 em linha | Fácil +5 · Normal +15 |
| 🚢 Batalha Naval | Single-player contra a CPU | Afundar toda a frota inimiga | +25 |
| 🧠 Memória | Single-player contra a CPU | Formar mais pares que a CPU | +15 |
| 💣 Campo Minado | Single-player | Abrir todas as casas sem minas | Fácil +10 · Médio +20 · Difícil +35 |

Toda vitória soma pontos ao perfil do jogador, salvo no Firestore. Esses pontos definem a posição
no **ranking**.

---

## ✅ Requisitos atendidos

| Requisito | Como foi atendido |
|---|---|
| Tela de autenticação | Login com e-mail e senha (Firebase Authentication), com opção **"Esqueci minha senha"** |
| Tela de cadastro | Apenas os campos necessários: **nome de jogador, e-mail e senha** |
| Tela de jogo single-player com pontuação | 6 jogos contra o computador; cada vitória soma pontos |
| Tela de ranking | Mostra **9 jogadores**: 4 com pontuação imediatamente superior, o jogador autenticado (destacado) e 4 com pontuação imediatamente inferior, com posição, nome e pontos |
| Persistência remota no Firebase | Firebase Authentication + Cloud Firestore |
| **Extra: multiplayer** | Xadrez online por turnos: cada jogador pode ter **N partidas simultâneas** e espera a vez do adversário em cada uma |

---

## 🖥️ Telas do aplicativo

| Tela | Arquivo | Descrição |
|---|---|---|
| Login | `app/login.js` | Entrada com e-mail e senha |
| Cadastro | `app/register.js` | Criação de conta (nome, e-mail, senha e confirmação) |
| Esqueci minha senha | `app/forgot.js` | Envia e-mail de redefinição de senha |
| Console (tela principal) | `app/index.js` | Emulador para escolher o jogo; mostra pontos, vitórias e derrotas; acesso ao ranking e botão de sair |
| Xadrez vs. computador | `app/single.js` | Escolha de cor e dificuldade; partida contra a IA |
| Lobby multiplayer | `app/lobby.js` | Criar partida, entrar em partidas abertas, listar "Minhas partidas" com o selo **SUA VEZ** |
| Partida multiplayer | `app/match/[id].js` | Tabuleiro sincronizado em tempo real, controle de turno e desistência |
| Quiz | `app/games/quiz.js` | 10 perguntas contra a CPU |
| Jogo da Velha | `app/games/velha.js` | X (jogador) contra O (CPU) |
| Batalha Naval | `app/games/naval.js` | Tabuleiros 8x8 com 4 navios |
| Memória | `app/games/memoria.js` | 16 cartas (8 pares) contra a CPU |
| Campo Minado | `app/games/minado.js` | 3 tamanhos de campo |
| Ranking | `app/ranking.js` | Janela de 9 jogadores ao redor do usuário |

### Fluxo de navegação

```
Login ──► Cadastro
  │  └──► Esqueci minha senha
  ▼
Console (emulador) ──► Xadrez vs. IA
  │                ├──► Xadrez Online ──► Lobby ──► Partida
  │                ├──► Quiz / Jogo da Velha / Batalha Naval / Memória / Campo Minado
  │                └──► Ranking
  └──► Sair (volta ao Login)
```

As telas de jogo só ficam acessíveis com usuário autenticado: o `app/_layout.js` usa
`Stack.Protected` do Expo Router. Se a sessão terminar, o app volta automaticamente para o login.

---

## 🛠️ Tecnologias utilizadas

| Tecnologia | Uso no projeto |
|---|---|
| **React Native + Expo** | Desenvolvimento mobile multiplataforma (Android, iOS e Web) e execução no Expo Go |
| **Expo Router** | Navegação baseada em arquivos e proteção de rotas por autenticação |
| **Firebase Authentication** | Cadastro, login, logout e redefinição de senha por e-mail |
| **Cloud Firestore** | Banco de dados NoSQL remoto: perfis, pontuações e partidas multiplayer |
| **AsyncStorage** | Mantém o usuário logado entre aberturas do app |
| **chess.js** | Regras do xadrez: lances legais, xeque, xeque-mate, empates |
| **Expo Snack** | Publicação online do app para execução pelo navegador e pelo Expo Go |
| **GitHub** | Versionamento do código-fonte |

---

## 🏗️ Arquitetura do código-fonte

O código está organizado em **três camadas**:

```
SRC/
├── app/            → TELAS (cada arquivo é uma rota do Expo Router)
├── components/     → COMPONENTES VISUAIS reutilizáveis
├── lib/            → REGRAS DE NEGÓCIO E ACESSO A DADOS (serviços)
└── bd/             → PROJETO DO BANCO DE DADOS
```

```
┌────────────────────┐     ┌────────────────────┐     ┌──────────────┐
│   Telas (app/)     │ ──► │  Serviços (lib/)   │ ──► │   Firebase   │
│ login, console,    │     │ userService        │     │ Auth         │
│ jogos, ranking...  │     │ gameService        │     │ Firestore    │
└─────────┬──────────┘     └────────────────────┘     └──────────────┘
          │
          ▼
┌────────────────────┐
│ Componentes        │
│ ChessBoard, arcade │
└────────────────────┘
```

As telas **não acessam o Firestore diretamente**. Toda leitura e gravação passa pelos serviços da
pasta `lib/`. Isso deixa o código organizado e facilita a manutenção.

### Pasta `app/` (telas)

| Arquivo | Responsabilidade |
|---|---|
| `_layout.js` | Envolve o app no contexto de autenticação e define a pilha de telas, separando as rotas públicas (login, cadastro) das protegidas |
| `+not-found.js` | Redireciona endereços desconhecidos para a tela inicial ou para o login |
| demais arquivos | Telas descritas na seção "Telas do aplicativo" |

### Pasta `components/` (componentes visuais)

| Arquivo | Responsabilidade |
|---|---|
| `ChessBoard.js` | Tabuleiro de xadrez interativo: seleção de peça, destaque dos lances possíveis, do último lance e do rei em xeque; inverte o tabuleiro para quem joga de pretas |
| `arcade.js` | Tema retrô dos jogos: placar "VOCÊ x CPU", botões, seletor de dificuldade e faixa de resultado (vitória/derrota/empate) |
| `authStyles.js` | Estilos compartilhados pelas telas de login, cadastro e recuperação de senha |
| `ui.js` | Botões, campos de texto, cartões e paleta de cores das telas do xadrez |

### Pasta `lib/` (serviços e regras)

| Arquivo | Responsabilidade |
|---|---|
| `firebase.js` | Inicializa o Firebase (Auth com persistência + Firestore) |
| `firebaseConfig.json` | Credenciais do projeto Firebase |
| `AuthContext.js` | Contexto React que fornece o usuário logado e o perfil dele (atualizado em tempo real) para todas as telas |
| `userService.js` | Cadastro, login, logout, redefinição de senha, registro de resultados/pontos e cálculo do ranking |
| `gameService.js` | Partidas multiplayer: criar, entrar, jogar, desistir e contabilizar o resultado |
| `chessAI.js` | Inteligência artificial do xadrez (Minimax com poda alfa-beta) |
| `useGameResult.js` | Hook usado pelos jogos para gravar o resultado **uma única vez** por partida |
| `games.js` | Catálogo de jogos exibido no console |
| `quizQuestions.js` | Banco com 40 perguntas do Quiz |
| `errors.js` | Tradução das mensagens de erro do Firebase para o português |

---

## 🗄️ Banco de dados (Cloud Firestore)

O Firestore é um banco **NoSQL orientado a documentos**. O projeto usa **duas coleções**:

```
Firestore
├── users/{uid}       → um documento por usuário (id = uid do Firebase Auth)
└── games/{gameId}    → um documento por partida multiplayer
```

### Coleção `users`

| Campo | Tipo | Descrição |
|---|---|---|
| `name` | string | Nome de jogador (exibido no ranking e nas partidas) |
| `email` | string | E-mail da conta |
| `score` | number | Pontuação total (usada no ranking) |
| `wins` | number | Total de vitórias |
| `losses` | number | Total de derrotas |
| `draws` | number | Total de empates |
| `createdAt` | timestamp | Data de cadastro |

> A senha **não** é salva no Firestore. Ela fica protegida no Firebase Authentication.

### Coleção `games`

| Campo | Tipo | Descrição |
|---|---|---|
| `whiteId` / `whiteName` | string | Jogador que criou a partida (brancas) |
| `blackId` / `blackName` | string ou null | Jogador que entrou na partida (pretas) |
| `players` | array | IDs dos dois jogadores (usado para buscar "minhas partidas") |
| `status` | string | `waiting` (aguardando) → `active` (em andamento) → `finished` (terminada) ou `cancelled` |
| `fen` | string | Posição atual do tabuleiro em notação FEN |
| `turn` | string | De quem é a vez: `w` (brancas) ou `b` (pretas) |
| `moves` | array | Histórico de lances (ex.: `e4`, `Nf3`) |
| `lastMove` | map | Casas de origem e destino do último lance |
| `result` | string | `white`, `black` ou `draw` |
| `endReason` | string | `checkmate`, `resign`, `stalemate` ou `draw` |
| `winnerId` | string | ID do vencedor |
| `statsApplied` | map | Marca quais jogadores já tiveram o resultado contabilizado (evita somar pontos duas vezes) |
| `createdAt` / `updatedAt` | timestamp | Datas de criação e da última jogada |

### Relacionamentos

```
users (1) ───< games.whiteId
users (1) ───< games.blackId
```

Um usuário pode participar de **várias partidas ao mesmo tempo**.

### Regras de segurança

- **users:** qualquer usuário logado pode **ler** (necessário para o ranking). Cada usuário só
  **cria e altera o próprio documento**, a conta começa com 0 pontos e a pontuação nunca pode
  diminuir.
- **games:** qualquer usuário logado pode ler. Só quem cria a partida pode criá-la, como brancas.
  Só os jogadores da partida podem alterá-la. Outro usuário só pode entrar como pretas numa partida
  que esteja aguardando adversário.

As regras completas estão em `SRC/bd/firestore.rules`.

---

## ⚙️ Como funciona cada parte

### Autenticação
- **Cadastro:** cria a conta no Firebase Authentication e o documento do jogador na coleção `users`,
  com pontuação zerada.
- **Login:** a sessão fica salva no aparelho e o usuário continua logado ao reabrir o app.
- **Esqueci minha senha:** o Firebase envia um e-mail, em português, com um link para criar uma
  senha nova.

### Xadrez contra o computador (IA)
A IA usa o algoritmo **Minimax com poda alfa-beta**:
- avalia a posição pelo **valor das peças** (peão 100, cavalo 320, bispo 330, torre 500, dama 900)
  somado a **tabelas de posição**, que valorizam peças bem colocadas;
- analisa primeiro as capturas e promoções, o que torna a poda mais eficiente;
- a profundidade da análise muda com a dificuldade: **Fácil** olha 1 lance à frente e às vezes joga
  ao acaso; **Médio** olha 2 lances; **Difícil** olha 3 lances.

### Xadrez multiplayer (pontuação extra)
1. O jogador **cria uma partida** e fica com as brancas. Ela aparece na aba "Abertas" para os
   outros usuários.
2. Outro jogador **entra na partida** e fica com as pretas.
3. Cada lance é gravado no Firestore dentro de uma **transação**, que confere se é mesmo a vez
   daquele jogador e se o lance é legal. Isso impede jogadas fora de hora ou simultâneas.
4. O tabuleiro do adversário é atualizado **em tempo real** (`onSnapshot`).
5. O jogador pode ter **N partidas ao mesmo tempo**. Em "Minhas partidas", as que estão esperando a
   jogada dele aparecem com o selo **SUA VEZ**.
6. A partida termina em xeque-mate, empate ou desistência. Cada jogador recebe o resultado uma única
   vez, mesmo que esteja offline quando a partida acabar.

### Jogos da Central (single-player)
| Jogo | Como o computador joga |
|---|---|
| **Quiz** | Para cada pergunta, a CPU acerta com cerca de 60% de chance |
| **Jogo da Velha** | No Normal, a CPU completa a linha quando pode, bloqueia o jogador e prefere o centro e os cantos. No Fácil, joga quase ao acaso |
| **Batalha Naval** | A CPU atira em padrão xadrez até acertar um navio e depois tenta as casas vizinhas, até afundá-lo |
| **Memória** | A CPU lembra de cerca de 65% das cartas que viu. Quando sabe onde está um par, vai direto nele |
| **Campo Minado** | O computador sorteia as minas depois do primeiro toque, que nunca é mina. Casas vazias abrem as vizinhas automaticamente |

### Ranking
1. Busca todos os usuários ordenados por pontuação (do maior para o menor).
2. Encontra a posição do jogador autenticado.
3. Exibe os **4 jogadores logo acima**, o **jogador atual** (destacado) e os **4 logo abaixo**.
4. Se o jogador estiver entre os primeiros ou os últimos colocados, a lista é ajustada para
   continuar mostrando 9 jogadores.

---

## ▶️ Como executar

### Opção 1: Expo Snack (sem instalar nada)
1. Acesse https://snack.expo.dev/@otavioreis/app-jogo-firebase
2. Use a aba **Web** para jogar no navegador, ou a aba **My Device** para ler o QR Code com o Expo Go.

### Opção 2: no computador
Pré-requisitos: **Node.js** (versão LTS) e o app **Expo Go** no celular.

```bash
git clone https://github.com/OtavioReisFerrero/xadrez-multiplayer.git
cd xadrez-multiplayer/SRC
npm install
npx expo start
```

Leia o QR Code exibido no terminal com o **Expo Go**. O celular e o computador precisam estar no
mesmo Wi-Fi.

### Configuração do Firebase (para usar outro projeto)
1. Crie um projeto em https://console.firebase.google.com
2. Em **Authentication → Sign-in method**, ative **E-mail/senha**.
3. Crie o **Firestore Database** e, na aba **Regras**, cole o conteúdo de `SRC/bd/firestore.rules`.
4. Em **Configurações do projeto → Seus apps → Web**, copie o `firebaseConfig` para
   `SRC/lib/firebaseConfig.json`.

---

## 📂 Estrutura do repositório

```
├── README.md        → esta documentação
├── PRESENTATION/    → vídeo de demonstração (MP4) e QR Code
├── SRC/             → código-fonte do aplicativo
│   └── bd/          → projeto do banco de dados (modelo, regras e exportação do Firestore)
└── SNACK/           → arquivos adaptados para rodar no Expo Snack
```
