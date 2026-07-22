let quantidadeArtigosCategoria = 5;
let quantidadeResultadosBusca = 5;
function getBasePath() {
    const estaDentroDePages = window.location.pathname.includes("/pages/");
    return estaDentroDePages ? "../" : "";
}

async function carregarDados() {
    const basePath = getBasePath();

    try {
        const resposta = await fetch(`${basePath}data/artigos.json`);

        if (!resposta.ok) {
            throw new Error("Erro ao carregar artigos.json");
        }

        const dados = await resposta.json();
        return dados;

    } catch (erro) {
        console.error("Erro ao carregar os dados da Central:", erro);
        mostrarErroCarregamento();
        return null;
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    const dados = await carregarDados();

    if (!dados) {
        return;
    }

renderizarResultadosBusca(dados);
renderizarCategoria(dados);
renderizarArtigo(dados);
renderizarCategoriasHome(dados);
renderizarArtigosRecentesHome(dados);
renderizarArtigosPopularesHome(dados);
inicializarIntegracoes();
inicializarSeletorIdioma();

const loader = document.getElementById("page-loader");

if (loader) {
    loader.classList.add("hidden");
}});

/* -------------------------------------------------------*/

function pegarParametroUrl(nome) {
    const parametros = new URLSearchParams(window.location.search);
    return parametros.get(nome);
}

function normalizarTexto(texto) {
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

function buscarArtigos(artigos, termo) {
    if (!termo) {
        return artigos;
    }

    const termoNormalizado = normalizarTexto(termo);

    return artigos.filter((artigo) => {
        const textoCompleto = `
            ${artigo.titulo}
            ${artigo.resumo}
            ${artigo.categoria}
        `;

        return normalizarTexto(textoCompleto).includes(termoNormalizado);
    });
}

function renderizarResultadosBusca(dados) {
    const listaResultados = document.getElementById("search-results-list");

    if (!listaResultados) {
    return;
}

    const termo = pegarParametroUrl("q") || "Login Social";
    const resultados = buscarArtigos(dados.artigos, termo);

    const tituloBusca = document.querySelector(".search-results-header h1 span");
    const textoQuantidade = document.querySelector(".search-results-header p strong");
    const inputBusca = document.querySelector(".search-results-bar input");

    if (tituloBusca) {
        tituloBusca.textContent = `"${termo}"`;
    }

    if (textoQuantidade) {
        textoQuantidade.textContent = `${resultados.length} resultados encontrados.`;
    }

    if (inputBusca) {
        inputBusca.value = termo;
    }

    if (resultados.length === 0) {
        listaResultados.innerHTML = `
    <div class="empty-state-box">
        <span class="material-symbols-outlined">search_off</span>
        <h2>Nenhum resultado encontrado</h2>
        <p>Não encontramos conteúdos relacionados à sua pesquisa.</p>
        <a href="../index.html">Voltar para a Central</a>
    </div>
`;
return;

}

    const resultadosVisiveis = resultados.slice(0, quantidadeResultadosBusca);
    listaResultados.innerHTML = resultadosVisiveis.map((artigo) => {
        return `
            <a href="artigo.html?id=${artigo.id}" class="search-result-card">
                <div class="search-result-icon">
                    <span class="material-symbols-outlined">description</span>
                </div>

                <div class="search-result-content">
                    <div class="search-result-top">
                        <h2>${artigo.titulo}</h2>
                        <span>${artigo.atualizado}</span>
                    </div>

                    <p>${artigo.resumo}</p>

                    <small>Categoria: ${artigo.categoria}</small>
                </div>
            </a>
        `;
    }).join("");

    if (quantidadeResultadosBusca < resultados.length) {
    listaResultados.innerHTML += `
        <button class="search-load-more-button" id="search-load-more-button">
            Carregar mais resultados
            <span class="material-symbols-outlined">expand_more</span>
        </button>
    `;

    const botaoCarregarMaisBusca = document.getElementById("search-load-more-button");

    botaoCarregarMaisBusca.onclick = () => {
        quantidadeResultadosBusca += 5;
        renderizarResultadosBusca(dados);
    };
}

const searchRelatedCategories = document.getElementById("search-related-categories");
const searchPopularTags = document.getElementById("search-popular-tags");
const searchPopularArticles = document.getElementById("search-popular-articles");

if (searchRelatedCategories) {
    searchRelatedCategories.innerHTML = dados.categorias
        .slice(0, 4)
        .map(categoria => `
            <li>
                <a href="categoria.html?categoria=${categoria.id}">
                    ${categoria.nome}
                </a>
            </li>
        `)
        .join("");
}

if (searchPopularTags) {
    const tags = ["Login Social", "Voucher", "WhatsApp", "SMS"];

    searchPopularTags.innerHTML = tags
        .map(tag => `
            <a href="busca.html?q=${encodeURIComponent(tag)}">${tag}</a>
        `)
        .join("");
}

if (searchPopularArticles) {
    const artigosPopulares = dados.artigos
        .filter(artigo => artigo.popular)
        .slice(0, 5);

    searchPopularArticles.innerHTML = artigosPopulares
        .map(artigo => `
            <li>
                <a href="artigo.html?id=${artigo.id}">
                    ${artigo.titulo}
                </a>
            </li>
        `)
        .join("");
}
}

/* -------------------------------------------------------*/

function renderizarCategoria(dados) {
    const listaCategoria = document.getElementById("category-articles-list");

    if (!listaCategoria) {
        return;
    }

    const categoriaId = pegarParametroUrl("categoria") || "autenticacao";
    const categoria = dados.categorias.find((item) => item.id === categoriaId);

    if (!categoria) {
    listaCategoria.innerHTML = `
        <div class="empty-state-box">
            <span class="material-symbols-outlined">folder_off</span>
            <h2>Categoria não encontrada</h2>
            <p>Esta categoria não existe, foi removida ou está temporariamente indisponível.</p>
            <a href="../index.html">Voltar para a Central</a>
        </div>
    `;
    return;
}

    const artigosDaCategoria = dados.artigos.filter((artigo) => {
        return artigo.categoriaId === categoriaId;
    });

    const inputBuscaCategoria = document.getElementById("category-search-input");
    const termoBuscaCategoria = inputBuscaCategoria ? inputBuscaCategoria.value.trim() : "";

    const artigosFiltradosCategoria = termoBuscaCategoria
        ? buscarArtigos(artigosDaCategoria, termoBuscaCategoria)
        : artigosDaCategoria;

    const breadcrumbNome = document.getElementById("category-breadcrumb-name");
    const iconeCategoria = document.getElementById("category-icon");
    const tituloCategoria = document.getElementById("category-title");
    const contadorCategoria = document.getElementById("category-count");
    const descricaoCategoria = document.getElementById("category-description");
    const relatedList = document.getElementById("category-related-list");
    const popularList = document.getElementById("category-popular-list");
    const updatedList = document.getElementById("category-updated-list");

    if (breadcrumbNome) breadcrumbNome.textContent = categoria.nome;
    if (iconeCategoria) iconeCategoria.textContent = categoria.icone;
    if (tituloCategoria) tituloCategoria.textContent = categoria.nome;
    if (contadorCategoria) {
        contadorCategoria.textContent = `${artigosFiltradosCategoria.length} artigos disponíveis`;
    }
    if (descricaoCategoria) descricaoCategoria.textContent = categoria.descricao;

    if (artigosFiltradosCategoria.length === 0) {
        listaCategoria.innerHTML = `
    <div class="empty-state-box">
        <span class="material-symbols-outlined">article</span>
        <h2>Nenhum artigo encontrado</h2>
        <p>Não encontramos artigos relacionados à sua busca nesta categoria.</p>
        <a href="../index.html">Voltar para a Central</a>
    </div>
`;
    } else {
        const artigosVisiveis = artigosFiltradosCategoria.slice(0, quantidadeArtigosCategoria);

        listaCategoria.innerHTML = artigosVisiveis.map((artigo) => {
            return `
                <a href="artigo.html?id=${artigo.id}" class="category-article-card">
                    <div class="article-card-icon">
                        <span class="material-symbols-outlined">description</span>
                    </div>

                    <div class="article-card-content">
                        <h3>${artigo.titulo}</h3>
                        <p>${artigo.resumo}</p>
                        <span>Atualizado ${artigo.atualizado}</span>
                    </div>
                </a>
            `;
        }).join("");
    }

    const botaoCarregarMais = document.querySelector(".load-more-button");

    if (botaoCarregarMais) {
        if (quantidadeArtigosCategoria >= artigosFiltradosCategoria.length) {
            botaoCarregarMais.style.display = "none";
        } else {
            botaoCarregarMais.style.display = "flex";

            botaoCarregarMais.onclick = () => {
                quantidadeArtigosCategoria += 5;
                renderizarCategoria(dados);
            };
        }
    }

    const botaoBuscaCategoria = document.getElementById("category-search-button");

    if (inputBuscaCategoria && botaoBuscaCategoria) {
        botaoBuscaCategoria.onclick = () => {
            quantidadeArtigosCategoria = 5;
            renderizarCategoria(dados);
        };

        inputBuscaCategoria.onkeydown = (evento) => {
            if (evento.key === "Enter") {
                evento.preventDefault();
                quantidadeArtigosCategoria = 5;
                renderizarCategoria(dados);
            }
        };
    }

    if (relatedList) {
        const categoriasRelacionadas = dados.categorias
            .filter(cat => cat.id !== categoriaId)
            .slice(0, 4);

        relatedList.innerHTML = categoriasRelacionadas
            .map(cat => `
                <li>
                    <a href="categoria.html?categoria=${cat.id}">
                        ${cat.nome}
                    </a>
                </li>
            `)
            .join("");
    }

    if (popularList) {
        const populares = dados.artigos
            .filter(artigo => artigo.popular)
            .slice(0, 5);

        popularList.innerHTML = populares
            .map(artigo => `
                <li>
                    <a href="artigo.html?id=${artigo.id}">
                        ${artigo.titulo}
                    </a>
                </li>
            `)
            .join("");
    }

    if (updatedList) {
        const atualizados = [...dados.artigos].slice(0, 5);

        updatedList.innerHTML = atualizados
            .map(artigo => `
                <li>
                    <a href="artigo.html?id=${artigo.id}">
                        ${artigo.titulo}
                    </a>
                </li>
            `)
            .join("");
    }
}

/* -------------------------------------------------------*/

function atualizarMenuNestaPagina() {
    const menuLista = document.querySelector(
        ".article-sidebar-box ul"
    );

    if (!menuLista) {
        return;
    }

    const secoesDisponiveis = [
        {
            id: "antes-de-comecar",
            titulo: "Antes de começar"
        },
        {
            id: "passo-a-passo",
            titulo: "Passo a passo"
        },
        {
            id: "problemas-comuns",
            titulo: "Problemas comuns"
        },
        {
            id: "proximos-passos",
            titulo: "Próximos passos"
        }
    ].filter((secao) =>
        document.getElementById(secao.id)
    );

    menuLista.innerHTML = secoesDisponiveis
        .map(
            (secao) => `
                <li>
                    <a href="#${secao.id}">
                        ${secao.titulo}
                    </a>
                </li>
            `
        )
        .join("");

    const menuBox = menuLista.closest(
        ".article-sidebar-box"
    );

    if (menuBox) {
        menuBox.hidden =
            secoesDisponiveis.length === 0;
    }
}

function renderizarArtigo(dados) {
    const articleContent = document.getElementById("article-content");

    if (!articleContent) {
        return;
    }

    const artigoId = pegarParametroUrl("id") || "login-social";

let artigoPreview = null;
let artigosLocais = [];

try {
    artigoPreview = JSON.parse(
        localStorage.getItem("Wifire-studio-preview") || "null"
    );

    artigosLocais = JSON.parse(
        localStorage.getItem("Wifire-studio-artigos") || "[]"
    );
} catch (erro) {
    console.warn(
        "Não foi possível ler os artigos armazenados localmente.",
        erro
    );
}

const artigoLocal = artigosLocais.find(
    (item) => item.id === artigoId
);

const artigoJson = dados.artigos.find(
    (item) => item.id === artigoId
);

const artigo =
    artigoPreview?.id === artigoId
        ? artigoPreview
        : artigoLocal || artigoJson;

if (artigo) {
    const categoriaEncontrada = dados.categorias.find(
        (categoria) => categoria.id === artigo.categoriaId
    );

    artigo.categoria =
        categoriaEncontrada?.nome ||
        artigo.categoria ||
        "Categoria não definida";

    artigo.atualizado = artigo.atualizado || "agora";

    artigo.tempoLeitura =
        artigo.tempoLeitura ||
        "Tempo de leitura não informado";

    artigo.likes = artigo.likes || 0;
    artigo.dislikes = artigo.dislikes || 0;
    artigo.relacionados = artigo.relacionados || [];
    artigo.faq = artigo.faq || [];

    artigo.conteudo = {
        introducao: "",
        antesDeComecar: [],
        passoAPasso: [],
        dica: "",
        proximosPassos: "",
        ...artigo.conteudo
    };
} if (!artigo) {

    articleContent.innerHTML = `
        <div class="empty-state-box">
            <span class="material-symbols-outlined">error</span>
            <h2>Artigo não encontrado</h2>
            <p>O conteúdo solicitado não existe, foi removido ou está temporariamente indisponível.</p>
            <a href="../index.html">Voltar para a Central</a>
        </div>
    `;



    return;
}

    document.title = `${artigo.titulo} - Central de Ajuda Wifire`;

    const articleTitle = document.getElementById("article-title");
    const articleSummary = document.getElementById("article-summary");
    const articleCategory = document.getElementById("article-category");
    const articleUpdated = document.getElementById("article-updated");
    const articleReadingTime = document.getElementById("article-reading-time");
    const relatedArticlesList = document.getElementById("related-articles-list");
    const articleNavigation = document.getElementById("article-navigation");
    const feedbackLike = document.getElementById("feedback-like");
    const feedbackDislike = document.getElementById("feedback-dislike");
    const feedbackLikeCount = document.getElementById("feedback-like-count");
    const feedbackDislikeCount = document.getElementById("feedback-dislike-count");
    const feedbackMessage = document.getElementById("feedback-message");

    if (articleTitle) articleTitle.textContent = artigo.titulo;
    if (articleSummary) articleSummary.textContent = artigo.resumo;

    const breadcrumbCategoria = document.getElementById("article-breadcrumb-category");
const breadcrumbTitulo = document.getElementById("article-breadcrumb-title");

if (breadcrumbCategoria) {
    breadcrumbCategoria.textContent = artigo.categoria;
    breadcrumbCategoria.href = `categoria.html?categoria=${artigo.categoriaId}`;
}

if (breadcrumbTitulo) {
    breadcrumbTitulo.textContent = artigo.titulo;
}

    if (articleCategory) {
        articleCategory.innerHTML = `
            <span class="material-symbols-outlined">folder</span>
            Categoria: ${artigo.categoria}
        `;
    }

    if (articleUpdated) {
        articleUpdated.innerHTML = `
            <span class="material-symbols-outlined">update</span>
            Atualizado ${artigo.atualizado}
        `;
    }

    if (articleReadingTime) {
        articleReadingTime.innerHTML = `
            <span class="material-symbols-outlined">schedule</span>
            ${artigo.tempoLeitura}
        `;
    }

    if (relatedArticlesList) {

    const relacionados = artigo.relacionados
        .map(idRelacionado => {
            return dados.artigos.find(a => a.id === idRelacionado);
        })
        .filter(Boolean);

    relatedArticlesList.innerHTML = relacionados
        .map(relacionado => `
            <li>
                <a href="artigo.html?id=${relacionado.id}">
                    ${relacionado.titulo}
                </a>
            </li>
        `)
        .join("");
}

if (articleNavigation) {

    const artigosMesmaCategoria = dados.artigos.filter(
        a => a.categoriaId === artigo.categoriaId
    );

    const indiceAtual = artigosMesmaCategoria.findIndex(
        a => a.id === artigo.id
    );

    const artigoAnterior = artigosMesmaCategoria[indiceAtual - 1];
    const proximoArtigo = artigosMesmaCategoria[indiceAtual + 1];

    articleNavigation.innerHTML = `
        ${artigoAnterior ? `
            <a href="artigo.html?id=${artigoAnterior.id}" class="article-nav-card">
                <span>Artigo anterior</span>
                <strong>${artigoAnterior.titulo}</strong>
            </a>
        ` : `<div></div>`}

        ${proximoArtigo ? `
            <a href="artigo.html?id=${proximoArtigo.id}" class="article-nav-card text-right">
                <span>Próximo artigo</span>
                <strong>${proximoArtigo.titulo}</strong>
            </a>
        ` : `<div></div>`}
    `;
}

/* -------------------Feedback artigos--------------------------*/
if (feedbackLike && feedbackDislike && feedbackLikeCount && feedbackDislikeCount) {
    const feedbackKey = `feedback-${artigo.id}`;
    const votoSalvo = localStorage.getItem(feedbackKey);

    let likes = artigo.likes || 0;
    let dislikes = artigo.dislikes || 0;

    feedbackLikeCount.textContent = likes;
    feedbackDislikeCount.textContent = dislikes;

    function bloquearFeedback() {
        feedbackLike.disabled = true;
        feedbackDislike.disabled = true;

        feedbackLike.classList.add("feedback-disabled");
        feedbackDislike.classList.add("feedback-disabled");

        if (feedbackMessage) {
            feedbackMessage.hidden = false;
        }
    }

    if (votoSalvo) {
        bloquearFeedback();
    }

    feedbackLike.onclick = () => {
        if (localStorage.getItem(feedbackKey)) return;

        likes++;
        feedbackLikeCount.textContent = likes;

        localStorage.setItem(feedbackKey, "like");

        bloquearFeedback();

        console.warn("Integração futura: enviar feedback positivo para API.");
    };

    feedbackDislike.onclick = () => {
        if (localStorage.getItem(feedbackKey)) return;

        dislikes++;
        feedbackDislikeCount.textContent = dislikes;

        localStorage.setItem(feedbackKey, "dislike");

        bloquearFeedback();

        console.warn("Integração futura: enviar feedback negativo para API.");
    };
}

    articleContent.innerHTML = `
        <p>${artigo.conteudo.introducao}</p>

        ${
    artigo.conteudo.antesDeComecar.length
        ? `
            <h2 id="antes-de-comecar">
                Antes de começar
            </h2>

            <ul>
                ${artigo.conteudo.antesDeComecar
                    .map(item => `<li>${item}</li>`)
                    .join("")}
            </ul>
        `
        : ""
        }

        ${
    artigo.conteudo.passoAPasso.length
        ? `
            <h2 id="passo-a-passo">
                Passo a passo
            </h2>

            <ol>
                ${artigo.conteudo.passoAPasso
                    .map(item => `<li>${item}</li>`)
                    .join("")}
            </ol>
        `
        : ""
}

        ${
    artigo.conteudo.dica?.trim()
        ? `
            <div class="article-tip-box">
                <span class="material-symbols-outlined">
                    lightbulb
                </span>

                <div>
                    <strong>Dica:</strong>

                    <p>
                        ${artigo.conteudo.dica}
                    </p>
                </div>
            </div>
        `
        : ""
        }

        ${
    artigo.faq.length
        ? `
            <h2 id="problemas-comuns">
                Problemas comuns
            </h2>

            ${artigo.faq
                .map(
                    (item) => `
                        <details class="article-faq-item">
                            <summary>
                                <span>${item.pergunta}</span>

                                <span class="material-symbols-outlined">
                                    expand_more
                                </span>
                            </summary>

                            <div class="faq-answer">
                                ${item.resposta}
                            </div>
                        </details>
                    `
                )
                .join("")}
        `
        : ""
}
        

        ${
    artigo.conteudo.proximosPassos?.trim()
        ? `
            <h2 id="proximos-passos">
                Próximos passos
            </h2>

            <p>
                ${artigo.conteudo.proximosPassos}
            </p>
        `
        : ""
}
    `;

    const pageSectionsList = document.getElementById(
    "article-page-sections-list"
);

if (pageSectionsList) {
    const secoesDisponiveis = [];

    if (artigo.conteudo.antesDeComecar.length) {
        secoesDisponiveis.push({
            id: "antes-de-comecar",
            titulo: "Antes de começar"
        });
    }

    if (artigo.conteudo.passoAPasso.length) {
        secoesDisponiveis.push({
            id: "passo-a-passo",
            titulo: "Passo a passo"
        });
    }

    if (artigo.faq.length) {
        secoesDisponiveis.push({
            id: "problemas-comuns",
            titulo: "Problemas comuns"
        });
    }

    if (artigo.conteudo.proximosPassos?.trim()) {
        secoesDisponiveis.push({
            id: "proximos-passos",
            titulo: "Próximos passos"
        });
    }

    pageSectionsList.innerHTML = secoesDisponiveis
        .map(
            (secao) => `
                <li>
                    <a href="#${secao.id}">
                        ${secao.titulo}
                    </a>
                </li>
            `
        )
        .join("");

    const pageSectionsBox = pageSectionsList.closest(
        ".article-sidebar-box"
    );

    if (pageSectionsBox) {
        pageSectionsBox.hidden =
            secoesDisponiveis.length === 0;
    }
}
}

/* -------------------------------------------------------*/

function renderizarCategoriasHome(dados) {
    const gridCategorias = document.getElementById("home-categories-grid");

    if (!gridCategorias) {
        return;
    }

    gridCategorias.innerHTML = dados.categorias.map(categoria => {
        return `
            <a href="pages/categoria.html?categoria=${categoria.id}" class="category-card">

                <div class="category-icon">
                    <span class="material-symbols-outlined">${categoria.icone}</span>
                </div>

                <div class="category-content">
                    <h3>${categoria.nome}</h3>

                    <p>${categoria.descricao}</p>

                    <div class="category-link">
                        <span>Acessar</span>
                        <span class="material-symbols-outlined">chevron_right</span>
                    </div>
                </div>

            </a>
        `;
    }).join("");
}

/* -------------------------------------------------------*/

function renderizarArtigosRecentesHome(dados) {
    const listaRecentes = document.getElementById("home-recent-articles");

    if (!listaRecentes) {
        return;
    }

    const recentes = dados.artigos.slice(0, 5);

    listaRecentes.innerHTML = recentes.map(artigo => `
        <li class="article-item">
            <span class="material-symbols-outlined">description</span>
            <a href="pages/artigo.html?id=${artigo.id}">
                ${artigo.titulo}
            </a>
        </li>
    `).join("");
}

/* -------------------------------------------------------*/

function renderizarArtigosPopularesHome(dados) {
    const listaPopulares = document.getElementById("home-popular-articles");

    if (!listaPopulares) {
        return;
    }

    const populares = dados.artigos
        .filter(artigo => artigo.popular)
        .slice(0, 5);

    listaPopulares.innerHTML = populares.map(artigo => `
        <li class="article-item">
            <span class="material-symbols-outlined">description</span>
            <a href="pages/artigo.html?id=${artigo.id}">
                ${artigo.titulo}
            </a>
        </li>
    `).join("");
}

/* -------------------------------------------------------*/

function inicializarIntegracoes() {

    const chatButton = document.getElementById("chat-button");

    if (chatButton) {

        chatButton.addEventListener("click", () => {

            console.log("Integração futura: Oráculo");

            // TODO:
            // Integrar widget do Oráculo

        });

    }

    const supportButton = document.getElementById("support-button");

    if (supportButton) {

        supportButton.addEventListener("click", () => {

            console.log("Integração futura: Movidesk");

            // TODO:
            // Abrir formulário de chamados

        });

    }

}

const articleSupportButton = document.getElementById("article-support-button");

if (articleSupportButton) {
    articleSupportButton.addEventListener("click", () => {
        console.warn("Integração futura: abrir chamado via Movidesk.");
    });
}

function mostrarErroCarregamento() {
    const loader = document.getElementById("page-loader");

    if (loader) {
        loader.innerHTML = `
            <div class="loader-box">
                <span class="material-symbols-outlined">wifi_off</span>
                <p>Não foi possível carregar a Central de Ajuda.</p>
                <small>Verifique sua conexão ou tente novamente em alguns instantes.</small>
            </div>
        `;
    }
}

/* -------------------------------------------------------*/

function inicializarSeletorIdioma() {
    const languageSelect = document.getElementById("language-select");

    if (!languageSelect) return;

    const idiomaSalvo = localStorage.getItem("central-idioma") || "pt-BR";
    languageSelect.value = idiomaSalvo;

    languageSelect.addEventListener("change", () => {
        const idiomaSelecionado = languageSelect.value;

        localStorage.setItem("central-idioma", idiomaSelecionado);

        console.warn(
            `Integração futura: carregar textos e artigos no idioma ${idiomaSelecionado}.`
        );
    });
}