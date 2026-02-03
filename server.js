// =====================
// IMPORTAÇÕES
// =====================
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

// =====================
// CONFIGURAÇÃO
// =====================
const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

// =====================
// DADOS DO JOGO
// =====================
const salas = {};

const perguntas = {
  familia: [
    "Quem demora mais pra se arrumar?",
    "Quem come mais no almoço de família?",
    "Quem dorme mais tarde?",
    "Quem acorda mais cedo?",
    "Quem é mais bagunceiro?",
    "Quem reclama de tudo?",
    "Quem esquece aniversários?",
    "Quem ronca mais?",
    "Quem fica mais tempo no banheiro?",
    "Quem faz mais drama?"
  ],
  amigos: [
    "Quem sempre chega atrasado?",
    "Quem topa qualquer loucura?",
    "Quem some do nada?",
    "Quem ri de tudo?",
    "Quem fala que vai e não vai?",
    "Quem passa mais vergonha?",
    "Quem exagera as histórias?",
    "Quem nunca responde mensagem?",
    "Quem cancela em cima da hora?",
    "Quem se apaixona mais rápido?"
  ]
};

// =====================
// FUNÇÕES
// =====================
function gerarCodigoSala() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let codigo = "";
  for (let i = 0; i < 4; i++) {
    codigo += chars[Math.floor(Math.random() * chars.length)];
  }
  return codigo;
}

function iniciarPergunta(codigo) {
  const sala = salas[codigo];
  if (!sala) return;

  const lista = perguntas[sala.modo];
  const pergunta =
    lista[Math.floor(Math.random() * lista.length)];

  sala.votos = {};

  io.to(codigo).emit("novaPergunta", {
    pergunta,
    tempo: 15
  });

  setTimeout(() => finalizarPergunta(codigo), 15000);
}

function finalizarPergunta(codigo) {
  const sala = salas[codigo];
  if (!sala) return;

  let vencedor = "";
  let maior = 0;

  for (const nome in sala.votos) {
    if (sala.votos[nome] > maior) {
      maior = sala.votos[nome];
      vencedor = nome;
    }
  }

  io.to(codigo).emit("resultado", {
    vencedor
  });

  setTimeout(() => iniciarPergunta(codigo), 5000);
}

// =====================
// SOCKET.IO
// =====================
io.on("connection", (socket) => {
  console.log("🟢 Conectado:", socket.id);

  socket.on("criarSala", (modo, callback) => {
    const codigo = gerarCodigoSala();

    salas[codigo] = {
      jogadores: [],
      modo,
      votos: {}
    };

    socket.join(codigo);
    callback(codigo);

    setTimeout(() => iniciarPergunta(codigo), 2000);
  });

  socket.on("entrarSala", ({ codigo, nome }, callback) => {
    const sala = salas[codigo];
    if (!sala) return callback({ erro: "Sala não existe" });

    sala.jogadores.push({ id: socket.id, nome });
    socket.join(codigo);

    io.to(codigo).emit("jogadoresAtualizados", sala.jogadores);
    callback({ sucesso: true });
  });

  socket.on("votar", ({ codigo, nome }) => {
    const sala = salas[codigo];
    if (!sala) return;

    sala.votos[nome] = (sala.votos[nome] || 0) + 1;
  });

  socket.on("disconnect", () => {
    console.log("🔴 Saiu:", socket.id);
  });
});

// =====================
// START
// =====================
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("🔥 Servidor rodando na porta", PORT);
});
