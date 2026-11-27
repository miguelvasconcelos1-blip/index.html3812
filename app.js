// AV2 — lógica da coleção Boom Bap
// Os dados ficam em um array enquanto a página estiver aberta.
const itensColecao = [
  { id: 1, titulo: "Pumagiu", categoria: "Artista", descricao: "Artista apresentado neste projeto.", favorito: true },
  { id: 2, titulo: "Febre 90s", categoria: "Projeto", descricao: "Rap e influência da década de 1990.", favorito: false },
  { id: 3, titulo: "Black Alien", categoria: "Artista", descricao: "Nome importante do rap brasileiro.", favorito: true }
];

let proximoId = 4;
let mostrarApenasFavoritos = false;

const formColecao = document.querySelector("#formColecao");
const campoTitulo = document.querySelector("#tituloItem");
const campoCategoria = document.querySelector("#categoriaItem");
const campoDescricao = document.querySelector("#descricaoItem");
const listaColecao = document.querySelector("#listaColecao");
const campoBusca = document.querySelector("#buscaColecao");
const filtroCategoria = document.querySelector("#filtroCategoria");
const botaoFavoritos = document.querySelector("#btnFavoritos");
const estadoVazio = document.querySelector("#estadoVazio");
const feedback = document.querySelector("#mensagemFeedback");

// Mostra mensagens de sucesso ou erro para quem está usando a aplicação.
function mostrarFeedback(mensagem, tipo = "sucesso") {
  feedback.textContent = mensagem;
  feedback.classList.toggle("feedback-erro", tipo === "erro");
  feedback.classList.add("show");
  window.clearTimeout(mostrarFeedback.timer);
  mostrarFeedback.timer = window.setTimeout(() => feedback.classList.remove("show"), 3000);
}

// Evita que textos digitados pelo usuário sejam interpretados como HTML.
function escaparHTML(texto) {
  return String(texto).replace(/[&<>"']/g, caractere => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[caractere]);
}

// Atualiza os indicadores e desenha novamente os cards de acordo com os filtros.
function atualizarColecao() {
  const termo = campoBusca.value.trim().toLocaleLowerCase("pt-BR");
  const categoria = filtroCategoria.value;

  const itensFiltrados = itensColecao.filter(item => {
    const correspondeBusca = item.titulo.toLocaleLowerCase("pt-BR").includes(termo)
      || item.descricao.toLocaleLowerCase("pt-BR").includes(termo);
    const correspondeCategoria = categoria === "Todas" || item.categoria === categoria;
    const correspondeFavorito = !mostrarApenasFavoritos || item.favorito;
    return correspondeBusca && correspondeCategoria && correspondeFavorito;
  });

  document.querySelector("#totalItens").textContent = itensColecao.length;
  document.querySelector("#totalFavoritos").textContent = itensColecao.filter(item => item.favorito).length;
  document.querySelector("#totalCategorias").textContent = new Set(itensColecao.map(item => item.categoria)).size;

  listaColecao.innerHTML = itensFiltrados.map(item => `
    <article class="collection-item">
      <div class="flex-grow-1">
        <span class="item-category">${escaparHTML(item.categoria)}</span>
        <h4 class="mt-2">${escaparHTML(item.titulo)}</h4>
        ${item.descricao ? `<p>${escaparHTML(item.descricao)}</p>` : ""}
      </div>
      <div class="item-actions">
        <button type="button" data-acao="favoritar" data-id="${item.id}" class="${item.favorito ? "is-favorite" : ""}" aria-label="${item.favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}">${item.favorito ? "♥" : "♡"}</button>
        <button type="button" data-acao="remover" data-id="${item.id}" aria-label="Remover ${escaparHTML(item.titulo)}">Remover</button>
      </div>
    </article>
  `).join("");

  estadoVazio.classList.toggle("d-none", itensFiltrados.length > 0);
}

// Recebe e valida o formulário antes de incluir um novo registro no array.
formColecao.addEventListener("submit", evento => {
  evento.preventDefault();
  const titulo = campoTitulo.value.trim();
  const categoria = campoCategoria.value;
  const descricao = campoDescricao.value.trim();

  campoTitulo.classList.toggle("is-invalid", titulo.length < 2);
  campoCategoria.classList.toggle("is-invalid", !categoria);

  if (titulo.length < 2 || !categoria) {
    mostrarFeedback("Confira o nome e selecione uma categoria.", "erro");
    return;
  }

  const duplicado = itensColecao.some(item =>
    item.titulo.toLocaleLowerCase("pt-BR") === titulo.toLocaleLowerCase("pt-BR")
    && item.categoria === categoria
  );
  if (duplicado) {
    mostrarFeedback("Esse item já está cadastrado nessa categoria.", "erro");
    return;
  }

  itensColecao.push({ id: proximoId++, titulo, categoria, descricao, favorito: false });
  formColecao.reset();
  campoTitulo.classList.remove("is-invalid");
  campoCategoria.classList.remove("is-invalid");
  atualizarColecao();
  mostrarFeedback("Item adicionado à sua coleção!");
});

// Usa delegação de eventos para tratar os botões dos cards criados dinamicamente.
listaColecao.addEventListener("click", evento => {
  const botao = evento.target.closest("button[data-acao]");
  if (!botao) return;

  const id = Number(botao.dataset.id);
  const indice = itensColecao.findIndex(item => item.id === id);
  if (indice === -1) return;

  if (botao.dataset.acao === "favoritar") {
    itensColecao[indice].favorito = !itensColecao[indice].favorito;
    mostrarFeedback(itensColecao[indice].favorito ? "Adicionado aos favoritos!" : "Removido dos favoritos.");
  } else if (botao.dataset.acao === "remover") {
    const removido = itensColecao.splice(indice, 1)[0];
    mostrarFeedback(`"${removido.titulo}" foi removido da coleção.`);
  }
  atualizarColecao();
});

campoBusca.addEventListener("input", atualizarColecao);
filtroCategoria.addEventListener("change", atualizarColecao);
botaoFavoritos.addEventListener("click", () => {
  mostrarApenasFavoritos = !mostrarApenasFavoritos;
  botaoFavoritos.setAttribute("aria-pressed", String(mostrarApenasFavoritos));
  botaoFavoritos.textContent = mostrarApenasFavoritos ? "♥ Ver todos" : "♡ Favoritos";
  atualizarColecao();
});

// Validação e confirmação local do formulário de contato (não envia dados a um servidor).
document.querySelector("#formContato").addEventListener("submit", evento => {
  evento.preventDefault();
  const formulario = evento.currentTarget;
  if (!formulario.checkValidity()) {
    formulario.classList.add("was-validated");
    mostrarFeedback("Preencha corretamente todos os campos.", "erro");
    return;
  }
  formulario.reset();
  formulario.classList.remove("was-validated");
  mostrarFeedback("Mensagem validada! Obrigado pelo contato.");
});

// Exibe os registros iniciais assim que a página é carregada.
atualizarColecao();
