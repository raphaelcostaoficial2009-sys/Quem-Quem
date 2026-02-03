const socket = io();

const area = document.getElementById("area");
const title = document.getElementById("title");

let codigoSala = "";
let meuNome = "";
let jogadores = [];

// ================= INÍCIO =================
mostrarInicio();

function mostrarInicio() {
  area.innerHTML = `
    <button onclick="criarSala()">Criar sala</button>
    <button onclick="mostrarEntrar()">Entrar na sala</button>
  `;
}

// ================= CRIAR SALA =================
function criarSala() {
  socket.emit("criarSala", "amigos", (codigo) => {
    codigoSala = codigo;
    mostrarNome();
  });
}

// ================= ENTRAR =================
function mostrarEntrar() {
  area.innerHTML = `
    <input id="codigo" placeholder="Código da sala">
    <input id="nome" placeholder="Seu nome">
    <button onclick="entrarSala()">Entrar</button>
  `;
}

function entrarSala() {
  codigoSala = document.getElementById("codigo").value.toUpperCase();
  meuNome = document.getElementById("nome").value.trim();
  if (!codigoSala || !meuNome) return;

  socket.emit("entrarSala", { codigo: codigoSala, nome: meuNome }, () => {
    mostrarSala();
  });
}

// ================= CRIADOR =================
function mostrarNome() {
  area.innerHTML = `
    <p>Código da sala:</p>
    <h2>${codigoSala}</h2>
    <input id="nome" placeholder="Seu nome">
    <button onclick="entrarCriador()">Entrar</button>
  `;
}

function entrarCriador() {
  meuNome = document.getElementById("nome").value.trim();
  if (!meuNome) return;

  socket.emit("entrarSala", { codigo: codigoSala, nome: meuNome }, () => {
    mostrarSala();
  });
}

// ================= SALA =================
function mostrarSala() {
  title.textContent = `Sala ${codigoSala}`;
  area.innerHTML = `
    <h3>Esperando pergunta...</h3>
    <div id="lista"></div>
    <div id="resultado"></div>
  `;
}

// ================= PERGUNTA =================
socket.on("novaPergunta", (dados) => {
  area.innerHTML = `
    <h2>${dados.pergunta}</h2>
    <p>⏳ ${dados.tempo}s</p>

    <div id="lista"></div>
    <button onclick="votar()">Votar</button>
    <div id="resultado"></div>
  `;
});

// ================= JOGADORES =================
socket.on("jogadoresAtualizados", (lista) => {
  jogadores = lista;
  const div = document.getElementById("lista");
  if (!div) return;

  div.innerHTML = jogadores
    .map(j => `<p>👤 ${j.nome}</p>`)
    .join("");
});

// ================= VOTO =================
function votar() {
  const escolhido =
    jogadores[Math.floor(Math.random() * jogadores.length)];
  if (!escolhido) return;

  socket.emit("votar", {
    codigo: codigoSala,
    nome: escolhido.nome
  });
}

// ================= RESULTADO =================
socket.on("resultado", (dados) => {
  const res = document.getElementById("resultado");
  if (res) {
    res.innerHTML = `
      <h2>Mais votado 😈</h2>
      <h1>${dados.vencedor || "Ninguém"}</h1>
    `;
  }
});
