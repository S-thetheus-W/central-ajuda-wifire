const loginForm = document.getElementById("admin-login-form");
const loginMessage = document.getElementById("admin-login-message");

if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const email = document.getElementById("admin-email").value.trim();
        const password = document.getElementById("admin-password").value.trim();

        if (!email || !password) {
            loginMessage.hidden = false;
            loginMessage.textContent = "Preencha o e-mail e a senha.";
            return;
        }

        loginMessage.hidden = false;
        loginMessage.textContent = "Login simulado com sucesso. Redirecionando...";

        // TODO:
        // Substituir por autenticação real via API, SSO ou sistema corporativo.

        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 800);
    });
}

const sidebarToggle = document.getElementById("admin-sidebar-toggle");
const logoutButton = document.getElementById("admin-logout-button");

if (sidebarToggle) {
    sidebarToggle.addEventListener("click", () => {
        document.body.classList.toggle("sidebar-open");
    });
}

if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        window.location.href = "login.html";
    });
}

/* ===================================================
   DADOS DO DASHBOARD
=================================================== */

async function carregarDadosDashboard() {
    const dashboardTable = document.getElementById("dashboard-recent-articles");

    // Evita executar esta função na tela de login.
    if (!dashboardTable) {
        return;
    }

    try {
        const resposta = await fetch("../data/artigos.json");

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar o arquivo artigos.json.");
        }

        const dados = await resposta.json();

        renderizarResumoDashboard(dados);
        renderizarArtigosRecentesDashboard(dados);

        const artigosExcluidos = JSON.parse(
    localStorage.getItem("Wifire-studio-artigos-excluidos") || "[]"
);

    } catch (erro) {
        console.error("Erro ao carregar o Dashboard:", erro);

        dashboardTable.innerHTML = `
            <tr>
                <td colspan="6" class="admin-table-empty">
                    Não foi possível carregar os artigos.
                </td>
            </tr>
        `;
    }
}

function renderizarResumoDashboard(dados) {
    const totalArtigos = dados.artigos.length;
    const totalCategorias = dados.categorias.length;

    const publishedCount = document.getElementById(
        "dashboard-published-count"
    );

    const draftsCount = document.getElementById(
        "dashboard-drafts-count"
    );

    const categoriesCount = document.getElementById(
        "dashboard-categories-count"
    );

    const publicCount = document.getElementById(
        "dashboard-public-count"
    );

    /*
     * TODO:
     * Quando o modelo de dados possuir status e visibilidade,
     * substituir estes valores por filtros reais.
     */

    if (publishedCount) {
        publishedCount.textContent = totalArtigos;
    }

    if (draftsCount) {
        draftsCount.textContent = "0";
    }

    if (categoriesCount) {
        categoriesCount.textContent = totalCategorias;
    }

    if (publicCount) {
        publicCount.textContent = totalArtigos;
    }
}

function renderizarArtigosRecentesDashboard(dados) {
    const dashboardTable = document.getElementById(
        "dashboard-recent-articles"
    );

    if (!dashboardTable) {
        return;
    }

    const artigosRecentes = dados.artigos.slice(0, 5);

    if (artigosRecentes.length === 0) {
        dashboardTable.innerHTML = `
            <tr>
                <td colspan="6" class="admin-table-empty">
                    Nenhum artigo cadastrado.
                </td>
            </tr>
        `;

        return;
    }

    dashboardTable.innerHTML = artigosRecentes
        .map((artigo) => {
            return `
                <tr>
                    <td>
                        <a
                            href="../pages/artigo.html?id=${artigo.id}"
                            class="admin-table-title"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            ${artigo.titulo}
                        </a>
                    </td>

                    <td>${artigo.categoria}</td>

                    <td>
                        <span class="admin-status published">
                            Publicado
                        </span>
                    </td>

                    <td>Público</td>

                    <td>Atualizado ${artigo.atualizado}</td>

                    <td>Equipe Wifire</td>
                </tr>
            `;
        })
        .join("");
}

carregarDadosDashboard();

/* ===================================================
   GESTÃO DE ARTIGOS
=================================================== */

let adminArticlesData = [];
let adminArticlesFiltered = [];
let adminArticlesVisibleCount = 10;

async function carregarArtigosAdmin() {
    const articlesList = document.getElementById("admin-articles-list");

    if (!articlesList) {
        return;
    }

    try {
        const resposta = await fetch("../data/artigos.json");

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os artigos.");
        }

        const dados = await resposta.json();

const artigosLocais = JSON.parse(
    localStorage.getItem("Wifire-studio-artigos") || "[]"
);

const artigosExcluidos = JSON.parse(
    localStorage.getItem("Wifire-studio-artigos-excluidos") || "[]"
);

const artigosJson = dados.artigos
    .filter((artigo) => !artigosExcluidos.includes(artigo.id))
    .map((artigo, index) => ({
        ...artigo,
        autor: artigo.autor || "Equipe Wifire",
        criadoEm: artigo.criadoEm || artigo.atualizado,
        status: artigo.status || "publicado",
        visibilidade: artigo.visibilidade || "publico",
        idioma: artigo.idioma || "PT-BR",
        ordemOriginal: index
    }));

const artigosMesclados = [...artigosJson];

artigosLocais.forEach((artigoLocal) => {
    const indiceExistente = artigosMesclados.findIndex(
        (artigo) => artigo.id === artigoLocal.id
    );

    const categoriaEncontrada = dados.categorias.find(
        (categoria) => categoria.id === artigoLocal.categoriaId
    );

    const artigoPreparado = {
        ...artigoLocal,
        categoria:
            categoriaEncontrada?.nome ||
            artigoLocal.categoria ||
            "Categoria não definida",
        autor: artigoLocal.autor || "Matheus Oliveira",
        criadoEm: artigoLocal.criadoEm || "Agora",
        atualizado: artigoLocal.atualizado || "agora",
        idioma: artigoLocal.idioma || "PT-BR"
    };

    if (indiceExistente >= 0) {
        artigosMesclados[indiceExistente] = {
            ...artigosMesclados[indiceExistente],
            ...artigoPreparado
        };
    } else {
        artigosMesclados.unshift(artigoPreparado);
    }
});

adminArticlesData = artigosMesclados;

        adminArticlesFiltered = [...adminArticlesData];

        preencherFiltroCategorias(dados.categorias);
        inicializarFiltrosArtigos();
        renderizarArtigosAdmin();

    } catch (erro) {
        console.error("Erro ao carregar artigos no painel:", erro);

        articlesList.innerHTML = `
            <tr>
                <td colspan="10" class="admin-table-empty">
                    Não foi possível carregar os artigos.
                </td>
            </tr>
        `;

        esconderLoaderArtigos();
    }
}

function preencherFiltroCategorias(categorias) {
    const categoryFilter = document.getElementById("admin-filter-category");

    if (!categoryFilter) {
        return;
    }

    categoryFilter.innerHTML = `
        <option value="">Todas as categorias</option>

        ${categorias
            .map(
                (categoria) => `
                    <option value="${categoria.id}">
                        ${categoria.nome}
                    </option>
                `
            )
            .join("")}
    `;
}

function inicializarFiltrosArtigos() {
    const searchInput = document.getElementById("admin-articles-search");
    const statusFilter = document.getElementById("admin-filter-status");
    const visibilityFilter = document.getElementById(
        "admin-filter-visibility"
    );
    const categoryFilter = document.getElementById(
        "admin-filter-category"
    );

    const aplicarFiltros = () => {
        const termo = searchInput
            ? normalizarTextoAdmin(searchInput.value.trim())
            : "";

        const status = statusFilter ? statusFilter.value : "";
        const visibilidade = visibilityFilter
            ? visibilityFilter.value
            : "";
        const categoria = categoryFilter ? categoryFilter.value : "";

        adminArticlesFiltered = adminArticlesData.filter((artigo) => {
            const textoCompleto = normalizarTextoAdmin(`
                ${artigo.titulo}
                ${artigo.resumo}
                ${artigo.categoria}
                ${artigo.autor}
            `);

            const correspondeBusca =
                !termo || textoCompleto.includes(termo);

            const correspondeStatus =
                !status || artigo.status === status;

            const correspondeVisibilidade =
                !visibilidade ||
                artigo.visibilidade === visibilidade;

            const correspondeCategoria =
                !categoria || artigo.categoriaId === categoria;

            return (
                correspondeBusca &&
                correspondeStatus &&
                correspondeVisibilidade &&
                correspondeCategoria
            );
        });

        adminArticlesVisibleCount = 10;
        renderizarArtigosAdmin();
    };

    if (searchInput) {
        searchInput.addEventListener("input", aplicarFiltros);
    }

    if (statusFilter) {
        statusFilter.addEventListener("change", aplicarFiltros);
    }

    if (visibilityFilter) {
        visibilityFilter.addEventListener("change", aplicarFiltros);
    }

    if (categoryFilter) {
        categoryFilter.addEventListener("change", aplicarFiltros);
    }
}

function normalizarTextoAdmin(texto) {
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

function renderizarArtigosAdmin() {
    const articlesList = document.getElementById("admin-articles-list");
    const listEnd = document.getElementById("admin-list-end");

    if (!articlesList) {
        return;
    }

    const artigosVisiveis = adminArticlesFiltered.slice(
        0,
        adminArticlesVisibleCount
    );

    if (artigosVisiveis.length === 0) {
        articlesList.innerHTML = `
            <tr>
                <td colspan="10" class="admin-table-empty">
                    Nenhum artigo encontrado.
                </td>
            </tr>
        `;

        esconderLoaderArtigos();

        if (listEnd) {
            listEnd.hidden = true;
        }

        return;
    }

    articlesList.innerHTML = artigosVisiveis
        .map(
            (artigo) => `
                <tr>
                    <td>
                        <input
                            type="checkbox"
                            class="admin-article-checkbox"
                            value="${artigo.id}"
                            aria-label="Selecionar ${artigo.titulo}"
                        >
                    </td>

                    <td>
                        <a
                            href="artigo-editor.html?id=${artigo.id}"
                            class="admin-table-title"
                        >
                            ${artigo.titulo}
                        </a>
                    </td>

                    <td>${artigo.autor}</td>
                    <td>${artigo.criadoEm}</td>
                    <td>${artigo.atualizado}</td>

                    <td>
    <span class="admin-status ${artigo.status}">
        ${formatarStatusAdmin(artigo.status)}
    </span>
</td>

<td>${formatarVisibilidadeAdmin(artigo.visibilidade)}</td>
                    <td>${artigo.categoria}</td>
                    <td>${artigo.idioma}</td>

                    <td>
                        <div class="admin-row-actions">

                            <a
                                href="../pages/artigo.html?id=${artigo.id}"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Visualizar artigo"
                            >
                                <span class="material-symbols-outlined">
                                    visibility
                                </span>
                            </a>

                            <button
                                type="button"
                                class="admin-article-action-button"
                                data-article-action="duplicate"
                                data-article-id="${artigo.id}"
                                aria-label="Duplicar artigo"
                            >
                                 <span class="material-symbols-outlined">
                                 content_copy
                                 </span>
                             </button>

                            <a
                                href="artigo-editor.html?id=${artigo.id}"
                                aria-label="Editar artigo"
                            >
                                <span class="material-symbols-outlined">
                                    edit
                                </span>
                            </a>

                        </div>
                    </td>
                </tr>
            `
        )
        .join("");

        articlesList.querySelectorAll("[data-article-action='duplicate']")
    .forEach((botao) => {
        botao.addEventListener("click", () => {
            duplicarArtigo(botao.dataset.articleId);
        });
    });

            inicializarSelecaoArtigos();

    const chegouAoFim =
        adminArticlesVisibleCount >= adminArticlesFiltered.length;

    const loader = document.getElementById("admin-infinite-loader");

    if (loader) {
        loader.hidden = true;
    }

    if (listEnd) {
        listEnd.hidden = !chegouAoFim;
    }
}

carregarArtigosAdmin();
/* ===================================================
   SELEÇÃO MÚLTIPLA DE ARTIGOS
=================================================== */

function inicializarSelecaoArtigos() {
    const checkboxes = document.querySelectorAll(
        ".admin-article-checkbox"
    );

    const selectAll = document.getElementById("admin-select-all");
    const bulkActions = document.getElementById("admin-bulk-actions");
    const selectedCount = document.getElementById(
        "admin-selected-count"
    );

    if (!bulkActions || !selectedCount) {
        return;
    }

    const atualizarSelecao = () => {
        const checkboxesAtuais = document.querySelectorAll(
            ".admin-article-checkbox"
        );

        const selecionados = document.querySelectorAll(
            ".admin-article-checkbox:checked"
        );

        selectedCount.textContent = selecionados.length;
        bulkActions.hidden = selecionados.length === 0;

        if (selectAll) {
            selectAll.checked =
                checkboxesAtuais.length > 0 &&
                selecionados.length === checkboxesAtuais.length;

            selectAll.indeterminate =
                selecionados.length > 0 &&
                selecionados.length < checkboxesAtuais.length;
        }
    };

    checkboxes.forEach((checkbox) => {
        checkbox.onchange = atualizarSelecao;
    });

    if (selectAll) {
        selectAll.checked = false;
        selectAll.indeterminate = false;

        selectAll.onchange = () => {
            const checkboxesAtuais = document.querySelectorAll(
                ".admin-article-checkbox"
            );

            checkboxesAtuais.forEach((checkbox) => {
                checkbox.checked = selectAll.checked;
            });

            atualizarSelecao();
        };
    }

    atualizarSelecao();
}

/* ===================================================
   MENU DE OPÇÕES DOS ARTIGOS
=================================================== */

function inicializarMenuOpcoesArtigos() {
    const optionsButton = document.getElementById("admin-options-button");
    const optionsMenu = document.getElementById("admin-options-menu");

    if (!optionsButton || !optionsMenu) {
        return;
    }

    optionsButton.addEventListener("click", (event) => {
        event.stopPropagation();
        optionsMenu.hidden = !optionsMenu.hidden;
    });

    optionsMenu.addEventListener("click", (event) => {
        const optionButton = event.target.closest("[data-option]");

        if (!optionButton) {
            return;
        }

        const option = optionButton.dataset.option;

        console.warn(
            `Integração futura: executar a ação "${option}" nos artigos selecionados.`
        );

        optionsMenu.hidden = true;
    });

    document.addEventListener("click", (event) => {
        const clicouDentroDoMenu = optionsMenu.contains(event.target);
        const clicouNoBotao = optionsButton.contains(event.target);

        if (!clicouDentroDoMenu && !clicouNoBotao) {
            optionsMenu.hidden = true;
        }
    });
}

inicializarMenuOpcoesArtigos();

/* ===================================================
   ROLAGEM INFINITA DOS ARTIGOS
=================================================== */

let carregandoMaisArtigos = false;

function inicializarRolagemInfinitaArtigos() {
    const articlesList = document.getElementById("admin-articles-list");

    if (!articlesList) {
        return;
    }

    window.addEventListener("scroll", () => {
        const distanciaDoFim =
            document.documentElement.scrollHeight -
            (window.scrollY + window.innerHeight);

        const aindaTemArtigos =
            adminArticlesVisibleCount < adminArticlesFiltered.length;

        if (
            distanciaDoFim < 300 &&
            aindaTemArtigos &&
            !carregandoMaisArtigos
        ) {
            carregandoMaisArtigos = true;

            const loader = document.getElementById(
                "admin-infinite-loader"
            );

            if (loader) {
                loader.hidden = false;
            }

            setTimeout(() => {
                adminArticlesVisibleCount += 10;
                renderizarArtigosAdmin();
                carregandoMaisArtigos = false;
            }, 400);
        }
    });
}

inicializarRolagemInfinitaArtigos();

/* ===================================================
   EDITOR DE ARTIGOS
=================================================== */

let articleRichEditor = null;

function inicializarEditorRicoArtigo() {
    const editorElement = document.getElementById(
        "article-content-editor"
    );

    if (!editorElement || typeof Quill === "undefined") {
        return;
    }

    articleRichEditor = new Quill(editorElement, {
        theme: "snow",

        placeholder:
            "Digite ou cole aqui o conteúdo completo do artigo...",

        modules: {
            toolbar: [
                [
                    {
                        header: [1, 2, 3, false]
                    }
                ],

                [
                    "bold",
                    "italic",
                    "underline",
                    "strike"
                ],

                [
                    {
                        list: "ordered"
                    },
                    {
                        list: "bullet"
                    }
                ],

                [
                    {
                        align: []
                    }
                ],

                [
                    "link",
                    "image",
                    "blockquote",
                    "code-block"
                ],

                [
                    "clean"
                ]
            ]
        }
    });

    articleRichEditor.on("text-change", () => {
    artigoPossuiAlteracoesNaoSalvas = true;
});
}

inicializarEditorRicoArtigo();

/* ===================================================
   CARREGAMENTO DO EDITOR DE ARTIGOS
=================================================== */

async function carregarDadosEditorArtigo() {
    const articleForm = document.getElementById("admin-article-form");

    if (!articleForm) {
        return;
    }

    try {
        const resposta = await fetch("../data/artigos.json");

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os dados do editor.");
        }

        const dados = await resposta.json();

const artigosLocais = JSON.parse(
    localStorage.getItem("Wifire-studio-artigos") || "[]"
);

const artigosMesclados = [...dados.artigos];

artigosLocais.forEach((artigoLocal) => {
    const indiceExistente = artigosMesclados.findIndex(
        (artigo) => artigo.id === artigoLocal.id
    );

    if (indiceExistente >= 0) {
        artigosMesclados[indiceExistente] = {
            ...artigosMesclados[indiceExistente],
            ...artigoLocal
        };
    } else {
        artigosMesclados.push(artigoLocal);
    }
});

preencherCategoriasEditor(dados.categorias);
carregarArtigoParaEdicao(artigosMesclados);

    } catch (erro) {
        console.error("Erro ao carregar o editor de artigos:", erro);
    }
}

function preencherCategoriasEditor(categorias) {
    const categorySelect = document.getElementById("article-category");

    if (!categorySelect) {
        return;
    }

    categorySelect.innerHTML = `
        <option value="">Selecione uma categoria</option>

        ${categorias
            .map(
                (categoria) => `
                    <option value="${categoria.id}">
                        ${categoria.nome}
                    </option>
                `
            )
            .join("")}
    `;
}

function carregarArtigoParaEdicao(artigos) {
    const parametros = new URLSearchParams(window.location.search);
    const artigoId = parametros.get("id");

    // Sem ID, configura a tela para criar um novo artigo.
    if (!artigoId) {
    atualizarSecoesOpcionaisPorConteudo();
    return;
}

    const artigo = artigos.find((item) => item.id === artigoId);

    if (!artigo) {
        console.warn("Artigo não encontrado para edição.");
        return;
    }
    
    const statusSelect = document.getElementById("article-status");
    const visibilitySelect = document.getElementById("article-visibility");
    const languageSelect = document.getElementById("article-language");
    const pageTitle = document.querySelector(".admin-editor-header h2");
    const titleInput = document.getElementById("article-title");
    const summaryInput = document.getElementById("article-summary");
    const tipInput = document.getElementById("article-tip");
    const nextStepsInput = document.getElementById(
        "article-next-steps"
    );
    const categorySelect = document.getElementById("article-category");
    const readingTimeInput = document.getElementById(
        "article-reading-time"
    );
    const popularInput = document.getElementById("article-popular");

    if (pageTitle) {
        pageTitle.textContent = "Editar artigo";
    }

    document.title = `${artigo.titulo} - Wifire Studio`;

    if (titleInput) {
        titleInput.value = artigo.titulo || "";
    }

    if (summaryInput) {
        summaryInput.value = artigo.resumo || "";
    }

    if (articleRichEditor) {
    articleRichEditor.root.innerHTML =
        artigo.conteudoHtml || "";
    }

    if (tipInput) {
        tipInput.value = artigo.conteudo?.dica || "";
    }

    if (nextStepsInput) {
        nextStepsInput.value =
            artigo.conteudo?.proximosPassos || "";
    }

    if (categorySelect) {
        categorySelect.value = artigo.categoriaId || "";
    }

    if (readingTimeInput) {
        readingTimeInput.value = artigo.tempoLeitura || "";
    }

    if (popularInput) {
        popularInput.checked = Boolean(artigo.popular);
    }

    if (statusSelect) {
    statusSelect.value = artigo.status || "rascunho";
    }

    if (visibilitySelect) {
    visibilitySelect.value = artigo.visibilidade || "publico";
    }

    if (languageSelect) {
    languageSelect.value = artigo.idioma || "PT-BR";
    }

    preencherFaqEditor(artigo.faq || []);
    atualizarSecoesOpcionaisPorConteudo();
}

function preencherListaDinamicaEditor(
    containerId,
    itens,
    fieldType,
    placeholder
) {
    const container = document.getElementById(containerId);

    if (!container) {
        return;
    }

    if (!itens.length) {
        container.innerHTML = "";
        return;
    }

    container.innerHTML = itens
        .map((item, index) => {
            const campo =
                fieldType === "textarea"
                    ? `
                        <textarea
                            rows="2"
                            placeholder="${placeholder}"
                        >${item}</textarea>
                    `
                    : `
                        <input
                            type="text"
                            value="${item}"
                            placeholder="${placeholder}"
                        >
                    `;

            return `
                <div class="admin-dynamic-item">
                    <span class="admin-dynamic-index">
                        ${index + 1}
                    </span>

                    ${campo}

                    <button
                        type="button"
                        class="admin-remove-item-button"
                        aria-label="Remover item"
                    >
                        <span class="material-symbols-outlined">
                            delete
                        </span>
                    </button>
                </div>
            `;
        })
        .join("");
}

function preencherFaqEditor(faq) {
    const faqList = document.getElementById("faq-editor-list");

    if (!faqList) {
        return;
    }

    if (!faq.length) {
        faqList.innerHTML = "";
        return;
    }

    faqList.innerHTML = faq
        .map(
            (item) => `
                <div class="admin-faq-editor-item">

                    <div class="admin-form-group">
                        <label>Pergunta</label>

                        <input
                            type="text"
                            value="${item.pergunta}"
                            placeholder="Digite a pergunta"
                        >
                    </div>

                    <div class="admin-form-group">
                        <label>Resposta</label>

                        <textarea
                            rows="4"
                            placeholder="Digite a resposta"
                        >${item.resposta}</textarea>
                    </div>

                    <button
                        type="button"
                        class="admin-remove-faq-button"
                    >
                        <span class="material-symbols-outlined">
                            delete
                        </span>

                        Remover pergunta
                    </button>

                </div>
            `
        )
        .join("");
}

carregarDadosEditorArtigo();

/* ===================================================
   CAMPOS DINÂMICOS DO EDITOR
=================================================== */

function atualizarIndicesLista(container) {
    const itens = container.querySelectorAll(".admin-dynamic-item");

    itens.forEach((item, index) => {
        const indice = item.querySelector(".admin-dynamic-index");

        if (indice) {
            indice.textContent = index + 1;
        }
    });
}

function criarItemDinamico(tipo, placeholder) {
    const item = document.createElement("div");
    item.className = "admin-dynamic-item";

    const campo =
        tipo === "textarea"
            ? `
                <textarea
                    rows="2"
                    placeholder="${placeholder}"
                ></textarea>
            `
            : `
                <input
                    type="text"
                    placeholder="${placeholder}"
                >
            `;

    item.innerHTML = `
        <span class="admin-dynamic-index">1</span>

        ${campo}

        <button
            type="button"
            class="admin-remove-item-button"
            aria-label="Remover item"
        >
            <span class="material-symbols-outlined">delete</span>
        </button>
    `;

    return item;
}

function inicializarListaDinamica({
    addButtonId,
    listId,
    fieldType,
    placeholder
}) {
    const addButton = document.getElementById(addButtonId);
    const list = document.getElementById(listId);

    if (!addButton || !list) {
        return;
    }

    addButton.addEventListener("click", () => {
        const novoItem = criarItemDinamico(
            fieldType,
            placeholder
        );

        list.appendChild(novoItem);
        atualizarIndicesLista(list);

        const campo = novoItem.querySelector("input, textarea");

        if (campo) {
            campo.focus();
        }
    });

    list.addEventListener("click", (event) => {
        const removeButton = event.target.closest(
            ".admin-remove-item-button"
        );

        if (!removeButton) {
            return;
        }

        const item = removeButton.closest(".admin-dynamic-item");

        if (item) {
            item.remove();
            atualizarIndicesLista(list);
        }
    });
}

function criarFaqEditorItem() {
    const item = document.createElement("div");
    item.className = "admin-faq-editor-item";

    item.innerHTML = `
        <div class="admin-form-group">
            <label>Pergunta</label>

            <input
                type="text"
                placeholder="Digite a pergunta"
            >
        </div>

        <div class="admin-form-group">
            <label>Resposta</label>

            <textarea
                rows="4"
                placeholder="Digite a resposta"
            ></textarea>
        </div>

        <button
            type="button"
            class="admin-remove-faq-button"
        >
            <span class="material-symbols-outlined">delete</span>
            Remover pergunta
        </button>
    `;

    return item;
}

function inicializarFaqDinamico() {
    const addFaqButton = document.getElementById("add-faq-button");
    const faqList = document.getElementById("faq-editor-list");

    if (!addFaqButton || !faqList) {
        return;
    }

    addFaqButton.addEventListener("click", () => {
        const novoFaq = criarFaqEditorItem();

        faqList.appendChild(novoFaq);

        const perguntaInput = novoFaq.querySelector("input");

        if (perguntaInput) {
            perguntaInput.focus();
        }
    });

    faqList.addEventListener("click", (event) => {
        const removeButton = event.target.closest(
            ".admin-remove-faq-button"
        );

        if (!removeButton) {
            return;
        }

        const faqItem = removeButton.closest(
            ".admin-faq-editor-item"
        );

        if (faqItem) {
            faqItem.remove();
        }
    });
}


inicializarFaqDinamico();

/* ===================================================
   AÇÕES DO EDITOR DE ARTIGOS
=================================================== */

let artigoPossuiAlteracoesNaoSalvas = false;
function inicializarAvisoAlteracoesNaoSalvas() {
    const articleForm = document.getElementById("admin-article-form");

    if (!articleForm) {
        return;
    }

    articleForm.addEventListener("input", () => {
        artigoPossuiAlteracoesNaoSalvas = true;
    });

    articleForm.addEventListener("change", () => {
        artigoPossuiAlteracoesNaoSalvas = true;
    });

    window.addEventListener("beforeunload", (event) => {
        if (!artigoPossuiAlteracoesNaoSalvas) {
            return;
        }

        event.preventDefault();
        event.returnValue = "";
    });
}

inicializarAvisoAlteracoesNaoSalvas();

function coletarDadosEditorArtigo() {
    const titulo = document.getElementById("article-title")?.value.trim() || "";
    const resumo = document.getElementById("article-summary")?.value.trim() || "";
    const categoriaId = document.getElementById("article-category")?.value || "";
    const status = document.getElementById("article-status")?.value || "rascunho";
    const visibilidade =
        document.getElementById("article-visibility")?.value || "publico";
    const idioma = document.getElementById("article-language")?.value || "pt-BR";
    const tempoLeitura =
        document.getElementById("article-reading-time")?.value.trim() || "";
    const popular = Boolean(
        document.getElementById("article-popular")?.checked
    );

    const conteudoHtml =
    articleRichEditor
        ? articleRichEditor.root.innerHTML
        : "";

    const faq = Array.from(
        document.querySelectorAll(".admin-faq-editor-item")
    )
        .map((item) => {
            const pergunta = item.querySelector("input")?.value.trim() || "";
            const resposta = item.querySelector("textarea")?.value.trim() || "";

            return {
                pergunta,
                resposta
            };
        })
        .filter((item) => item.pergunta || item.resposta);

    const artigoId =
        new URLSearchParams(window.location.search).get("id") ||
        gerarSlugAdmin(titulo);

    return {
        id: artigoId,
        titulo,
        resumo,
        categoriaId,
        status,
        visibilidade,
        idioma,
        tempoLeitura,
        popular,
        conteudoHtml,

        conteudo: {
        dica:
        document.getElementById("article-tip")?.value.trim() || "",
        proximosPassos:
        document.getElementById("article-next-steps")?.value.trim() || ""
      },
        faq,
        atualizadoEm: new Date().toISOString()
    };
}

function gerarSlugAdmin(texto) {
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}

function mostrarMensagemEditor(texto, tipo = "success") {
    const message = document.getElementById("admin-editor-message");

    if (!message) {
        return;
    }

    message.hidden = false;
    message.textContent = texto;
    message.dataset.type = tipo;

    window.clearTimeout(mostrarMensagemEditor.timeoutId);

    mostrarMensagemEditor.timeoutId = window.setTimeout(() => {
        message.hidden = true;
    }, 3500);
}

function validarDadosBasicosArtigo(artigo) {
    if (!artigo.titulo) {
        mostrarMensagemEditor(
            "Informe o título do artigo.",
            "error"
        );

        document.getElementById("article-title")?.focus();
        return false;
    }

    if (!artigo.resumo) {
        mostrarMensagemEditor(
            "Informe o resumo do artigo.",
            "error"
        );

        document.getElementById("article-summary")?.focus();
        return false;
    }

    if (!artigo.categoriaId) {
        mostrarMensagemEditor(
            "Selecione uma categoria.",
            "error"
        );

        document.getElementById("article-category")?.focus();
        return false;
    }

    return true;
}

function salvarArtigoLocal(statusForcado) {
    const artigo = coletarDadosEditorArtigo();

    if (!validarDadosBasicosArtigo(artigo)) {
        return null;
    }

    if (statusForcado) {
        artigo.status = statusForcado;
    }

    const artigosSalvos = JSON.parse(
        localStorage.getItem("Wifire-studio-artigos") || "[]"
    );

    const indiceExistente = artigosSalvos.findIndex(
        (item) => item.id === artigo.id
    );

    if (indiceExistente >= 0) {
        artigosSalvos[indiceExistente] = artigo;
    } else {
        artigosSalvos.push(artigo);
    }

    localStorage.setItem(
    "Wifire-studio-artigos",
    JSON.stringify(artigosSalvos)
    );

    artigoPossuiAlteracoesNaoSalvas = false;

 return artigo;
}

function inicializarAcoesEditorArtigo() {
    const draftButton = document.getElementById(
        "admin-save-draft-button"
    );

    const publishButton = document.getElementById(
        "admin-publish-button"
    );

    const previewButton = document.getElementById(
        "admin-preview-button"
    );

    if (draftButton) {
        draftButton.addEventListener("click", () => {
            const artigo = salvarArtigoLocal("rascunho");

            if (!artigo) {
                return;
            }

            mostrarMensagemEditor(
                "Rascunho salvo localmente com sucesso."
            );
        });
    }

    if (publishButton) {
        publishButton.addEventListener("click", () => {
            const artigo = salvarArtigoLocal("publicado");

            if (!artigo) {
                return;
            }

            mostrarMensagemEditor(
                "Artigo marcado como publicado na simulação local."
            );
        });
    }

    if (previewButton) {
        previewButton.addEventListener("click", () => {
            const artigo = coletarDadosEditorArtigo();

            if (!validarDadosBasicosArtigo(artigo)) {
                return;
            }

            localStorage.setItem(
                "Wifire-studio-preview",
                JSON.stringify(artigo)
            );

            window.open(
                "../pages/artigo.html?id=" + encodeURIComponent(artigo.id),
                "_blank",
                "noopener,noreferrer"
            );
        });
    }
}

document.addEventListener("click", (event) => {
    const cancelButton = event.target.closest(
        "#admin-cancel-button"
    );

    if (!cancelButton) {
        return;
    }

    if (!artigoPossuiAlteracoesNaoSalvas) {
        return;
    }

    event.preventDefault();

    abrirModalConfirmacao({
        titulo: "Descartar alterações",
        descricao:
            "Você possui alterações não salvas. Deseja realmente sair desta página?",
        confirmarTexto: "Sair",
        danger: true,

        onConfirm() {
            artigoPossuiAlteracoesNaoSalvas = false;
            window.location.href = "artigos.html";
        }
    });
});

inicializarAcoesEditorArtigo();

function formatarStatusAdmin(status) {
    const statusMap = {
        publicado: "Publicado",
        rascunho: "Rascunho",
        suspenso: "Suspenso"
    };

    return statusMap[status] || "Rascunho";
}

function formatarVisibilidadeAdmin(visibilidade) {
    const visibilityMap = {
        publico: "Público",
        interno: "Interno",
        privado: "Privado"
    };

    return visibilityMap[visibilidade] || "Privado";
}

/* ===================================================
   AÇÕES COLETIVAS DOS ARTIGOS
=================================================== */

function obterIdsArtigosSelecionados() {
    return Array.from(
        document.querySelectorAll(".admin-article-checkbox:checked")
    ).map((checkbox) => checkbox.value);
}

function obterArtigosLocais() {
    try {
        return JSON.parse(
            localStorage.getItem("Wifire-studio-artigos") || "[]"
        );
    } catch (erro) {
        console.warn("Não foi possível ler os artigos locais.", erro);
        return [];
    }
}

function salvarArtigosLocais(artigos) {
    localStorage.setItem(
        "Wifire-studio-artigos",
        JSON.stringify(artigos)
    );
}

function duplicarArtigo(id) {

    const artigoOriginal = adminArticlesData.find(
        (artigo) => artigo.id === id
    );

    if (!artigoOriginal) {
        return;
    }

    const artigosLocais = obterArtigosLocais();

    const artigoDuplicado = structuredClone(artigoOriginal);

    artigoDuplicado.id = `${artigoOriginal.id}-copia-${Date.now()}`;
    artigoDuplicado.titulo = `${artigoOriginal.titulo} (Cópia)`;
    artigoDuplicado.status = "rascunho";
    artigoDuplicado.atualizado = "agora";
    artigoDuplicado.criadoEm = "agora";
    artigoDuplicado.atualizadoEm = new Date().toISOString();

    artigosLocais.unshift(artigoDuplicado);

    salvarArtigosLocais(artigosLocais);

    carregarArtigosAdmin();
}

function atualizarStatusArtigosSelecionados(novoStatus) {
    const idsSelecionados = obterIdsArtigosSelecionados();

    if (!idsSelecionados.length) {
        return;
    }

    const artigosLocais = obterArtigosLocais();

    const artigosAtualizados = adminArticlesData
        .filter((artigo) => idsSelecionados.includes(artigo.id))
        .map((artigo) => ({
            ...artigo,
            status: novoStatus,
            atualizado: "agora",
            atualizadoEm: new Date().toISOString()
        }));

    artigosAtualizados.forEach((artigoAtualizado) => {
        const indiceExistente = artigosLocais.findIndex(
            (artigo) => artigo.id === artigoAtualizado.id
        );

        if (indiceExistente >= 0) {
            artigosLocais[indiceExistente] = artigoAtualizado;
        } else {
            artigosLocais.push(artigoAtualizado);
        }
    });

    salvarArtigosLocais(artigosLocais);

    adminArticlesData = adminArticlesData.map((artigo) => {
        const artigoAtualizado = artigosAtualizados.find(
            (item) => item.id === artigo.id
        );

        return artigoAtualizado || artigo;
    });

    adminArticlesFiltered = [...adminArticlesData];

    renderizarArtigosAdmin();
}

function excluirArtigosSelecionados() {
    const idsSelecionados = obterIdsArtigosSelecionados();

    if (!idsSelecionados.length) {
        return;
    }

    abrirModalConfirmacao({
    titulo: "Excluir artigos",
    descricao: `Deseja excluir ${idsSelecionados.length} artigo(s)? Essa ação não poderá ser desfeita.`,
    confirmarTexto: "Excluir",
    danger: true,

    onConfirm() {

        const artigosLocais = obterArtigosLocais().filter(
            (artigo) => !idsSelecionados.includes(artigo.id)
        );

        salvarArtigosLocais(artigosLocais);

        const excluidosAtuais = JSON.parse(
            localStorage.getItem("Wifire-studio-artigos-excluidos") || "[]"
        );

        const novosExcluidos = Array.from(
            new Set([...excluidosAtuais, ...idsSelecionados])
        );

        localStorage.setItem(
            "Wifire-studio-artigos-excluidos",
            JSON.stringify(novosExcluidos)
        );

        adminArticlesData = adminArticlesData.filter(
            (artigo) => !idsSelecionados.includes(artigo.id)
        );

        adminArticlesFiltered = adminArticlesFiltered.filter(
            (artigo) => !idsSelecionados.includes(artigo.id)
        );

        adminArticlesVisibleCount = 10;

        renderizarArtigosAdmin();
    }
});
}

function inicializarAcoesColetivasArtigos() {
    const bulkActions = document.getElementById("admin-bulk-actions");

    if (!bulkActions) {
        return;
    }

    bulkActions.addEventListener("click", (event) => {
        const button = event.target.closest("[data-action]");

        if (!button) {
            return;
        }

        const action = button.dataset.action;

        switch (action) {
            case "publish":
                atualizarStatusArtigosSelecionados("publicado");
                break;

            case "draft":
                atualizarStatusArtigosSelecionados("rascunho");
                break;

            case "suspend":
                atualizarStatusArtigosSelecionados("suspenso");
                break;

            case "delete":
                excluirArtigosSelecionados();
                break;
        }
    });

}


inicializarAcoesColetivasArtigos();

/* ===================================================
   GERENCIAMENTO DE CATEGORIAS
=================================================== */

let adminCategoriesData = [];
let adminCategoriesArticles = [];

async function carregarCategoriasAdmin() {
    const categoriesList = document.getElementById(
        "admin-categories-list"
    );

    // Impede a execução nas outras páginas do painel.
    if (!categoriesList) {
        return;
    }

    try {
        const resposta = await fetch("../data/artigos.json");

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar as categorias.");
        }

        const dados = await resposta.json();

        const categoriasLocais = obterCategoriasLocais();

        const categoriasExcluidas = obterCategoriasExcluidas();

        const categoriasJson = dados.categorias.filter(
            (categoria) => !categoriasExcluidas.includes(categoria.id)
        );

        const categoriasMescladas = [...categoriasJson];

        categoriasLocais.forEach((categoriaLocal) => {
            const indiceExistente = categoriasMescladas.findIndex(
                (categoria) => categoria.id === categoriaLocal.id
            );

            if (indiceExistente >= 0) {
                categoriasMescladas[indiceExistente] = {
                    ...categoriasMescladas[indiceExistente],
                    ...categoriaLocal
                };
            } else {
                categoriasMescladas.unshift(categoriaLocal);
            }
        });

        const artigosLocais = JSON.parse(
            localStorage.getItem("Wifire-studio-artigos") || "[]"
        );

        const artigosExcluidos = JSON.parse(
            localStorage.getItem(
                "Wifire-studio-artigos-excluidos"
            ) || "[]"
        );

        const artigosJson = dados.artigos.filter(
            (artigo) => !artigosExcluidos.includes(artigo.id)
        );

        const artigosMesclados = [...artigosJson];

        artigosLocais.forEach((artigoLocal) => {
            const indiceExistente = artigosMesclados.findIndex(
                (artigo) => artigo.id === artigoLocal.id
            );

            if (indiceExistente >= 0) {
                artigosMesclados[indiceExistente] = {
                    ...artigosMesclados[indiceExistente],
                    ...artigoLocal
                };
            } else {
                artigosMesclados.push(artigoLocal);
            }
        });

        adminCategoriesData = categoriasMescladas;
        adminCategoriesArticles = artigosMesclados;

        renderizarCategoriasAdmin();
        atualizarResumoCategorias();
        inicializarBuscaCategorias();

    } catch (erro) {
        console.error(
            "Erro ao carregar categorias no painel:",
            erro
        );

        categoriesList.innerHTML = `
            <tr>
                <td colspan="5" class="admin-table-empty">
                    Não foi possível carregar as categorias.
                </td>
            </tr>
        `;
    }
}

function obterCategoriasLocais() {
    try {
        return JSON.parse(
            localStorage.getItem(
                "Wifire-studio-categorias"
            ) || "[]"
        );
    } catch (erro) {
        console.warn(
            "Não foi possível ler as categorias locais.",
            erro
        );

        return [];
    }
}

function salvarCategoriasLocais(categorias) {
    localStorage.setItem(
        "Wifire-studio-categorias",
        JSON.stringify(categorias)
    );
}

function obterCategoriasExcluidas() {
    try {
        return JSON.parse(
            localStorage.getItem(
                "Wifire-studio-categorias-excluidas"
            ) || "[]"
        );
    } catch (erro) {
        return [];
    }
}

function contarArtigosDaCategoria(categoriaId) {
    return adminCategoriesArticles.filter(
        (artigo) => artigo.categoriaId === categoriaId
    ).length;
}

function renderizarCategoriasAdmin(categorias = adminCategoriesData) {
    const categoriesList = document.getElementById(
        "admin-categories-list"
    );

    const emptyMessage = document.getElementById(
        "admin-categories-empty"
    );

    if (!categoriesList) {
        return;
    }

    if (!categorias.length) {
        categoriesList.innerHTML = "";

        if (emptyMessage) {
            emptyMessage.hidden = false;
        }

        return;
    }

    if (emptyMessage) {
        emptyMessage.hidden = true;
    }

    categoriesList.innerHTML = categorias
        .map((categoria) => {
            const quantidadeArtigos =
                contarArtigosDaCategoria(categoria.id);

            return `
                <tr>
                    <td>
                        <div class="admin-category-badge">
                            <span class="material-symbols-outlined">
                                ${categoria.icone || "folder"}
                            </span>

                            <strong>
                                ${categoria.nome}
                            </strong>
                        </div>
                    </td>

                    <td>
                        ${categoria.descricao || "Sem descrição"}
                    </td>

                    <td>
                        <span class="material-symbols-outlined">
                            ${categoria.icone || "folder"}
                        </span>
                    </td>

                    <td>
                        <span class="admin-category-count">
                            ${quantidadeArtigos}
                        </span>
                    </td>

                    <td>
                        <div class="admin-row-actions">

                            <button
                                type="button"
                                class="admin-category-action-button"
                                data-category-action="edit"
                                data-category-id="${categoria.id}"
                                aria-label="Editar ${categoria.nome}"
                            >
                                <span class="material-symbols-outlined">
                                    edit
                                </span>
                            </button>

                            <button
                                type="button"
                                class="admin-category-action-button delete"
                                data-category-action="delete"
                                data-category-id="${categoria.id}"
                                aria-label="Excluir ${categoria.nome}"
                            >
                                <span class="material-symbols-outlined">
                                    delete
                                </span>
                            </button>

                        </div>
                    </td>
                </tr>
            `;
        })
        .join("");
}

function atualizarResumoCategorias() {
    const totalElement = document.getElementById(
        "admin-categories-total"
    );

    const articlesTotalElement = document.getElementById(
        "admin-categories-articles-total"
    );

    const emptyTotalElement = document.getElementById(
        "admin-empty-categories-total"
    );

    const categoriasVazias = adminCategoriesData.filter(
        (categoria) =>
            contarArtigosDaCategoria(categoria.id) === 0
    ).length;

    if (totalElement) {
        totalElement.textContent = adminCategoriesData.length;
    }

    if (articlesTotalElement) {
        articlesTotalElement.textContent =
            adminCategoriesArticles.length;
    }

    if (emptyTotalElement) {
        emptyTotalElement.textContent = categoriasVazias;
    }
}

function inicializarBuscaCategorias() {
    const searchInput = document.getElementById(
        "admin-categories-search"
    );

    if (!searchInput) {
        return;
    }

    searchInput.oninput = () => {
        const termo = normalizarTextoAdmin(
            searchInput.value.trim()
        );

        const categoriasFiltradas =
            adminCategoriesData.filter((categoria) => {
                const texto = normalizarTextoAdmin(`
                    ${categoria.nome}
                    ${categoria.descricao}
                    ${categoria.icone}
                `);

                return !termo || texto.includes(termo);
            });

        renderizarCategoriasAdmin(categoriasFiltradas);
    };
}

/* ===================================================
   MODAL DE CATEGORIA
=================================================== */

function abrirModalCategoria(categoria = null) {
    const modal = document.getElementById(
        "admin-category-modal"
    );

    const modalTitle = document.getElementById(
        "admin-category-modal-title"
    );

    const idInput = document.getElementById(
        "admin-category-id"
    );

    const nameInput = document.getElementById(
        "admin-category-name"
    );

    const descriptionInput = document.getElementById(
        "admin-category-description"
    );

    const iconInput = document.getElementById(
        "admin-category-icon"
    );

    const message = document.getElementById(
        "admin-category-message"
    );

    if (
        !modal ||
        !idInput ||
        !nameInput ||
        !descriptionInput ||
        !iconInput
    ) {
        return;
    }

    if (message) {
        message.hidden = true;
    }

    if (categoria) {
        if (modalTitle) {
            modalTitle.textContent = "Editar categoria";
        }

        idInput.value = categoria.id;
        nameInput.value = categoria.nome || "";
        descriptionInput.value =
            categoria.descricao || "";
        iconInput.value = categoria.icone || "folder";
    } else {
        if (modalTitle) {
            modalTitle.textContent = "Nova categoria";
        }

        idInput.value = "";
        nameInput.value = "";
        descriptionInput.value = "";
        iconInput.value = "folder";
    }

    atualizarPreviewIconeCategoria();

    modal.hidden = false;

    window.setTimeout(() => {
        nameInput.focus();
    }, 50);
}

function fecharModalCategoria() {
    const modal = document.getElementById(
        "admin-category-modal"
    );

    const form = document.getElementById(
        "admin-category-form"
    );

    if (modal) {
        modal.hidden = true;
    }

    if (form) {
        form.reset();
    }
}

function atualizarPreviewIconeCategoria() {
    const iconInput = document.getElementById(
        "admin-category-icon"
    );

    const preview = document.getElementById(
        "admin-category-icon-preview-symbol"
    );

    if (!iconInput || !preview) {
        return;
    }

    preview.textContent =
        iconInput.value.trim() || "folder";
}

function gerarIdCategoria(nome) {
    return nome
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}

function salvarCategoriaFormulario(event) {
    event.preventDefault();

    const idInput = document.getElementById(
        "admin-category-id"
    );

    const nameInput = document.getElementById(
        "admin-category-name"
    );

    const descriptionInput = document.getElementById(
        "admin-category-description"
    );

    const iconInput = document.getElementById(
        "admin-category-icon"
    );

    if (
        !idInput ||
        !nameInput ||
        !descriptionInput ||
        !iconInput
    ) {
        return;
    }

    const nome = nameInput.value.trim();
    const descricao = descriptionInput.value.trim();
    const icone = iconInput.value.trim() || "folder";

    if (!nome || !descricao) {
        return;
    }

    const idExistente = idInput.value;

    let categoriaId = idExistente;

    if (!categoriaId) {
        const slugBase =
            gerarIdCategoria(nome) || "nova-categoria";

        categoriaId = `${slugBase}-${Date.now()}`;
    }

    const categoria = {
        id: categoriaId,
        nome,
        descricao,
        icone
    };

    const categoriasLocais = obterCategoriasLocais();

    const indiceLocal = categoriasLocais.findIndex(
        (item) => item.id === categoria.id
    );

    if (indiceLocal >= 0) {
        categoriasLocais[indiceLocal] = categoria;
    } else {
        categoriasLocais.push(categoria);
    }

    salvarCategoriasLocais(categoriasLocais);

    const indiceGeral = adminCategoriesData.findIndex(
        (item) => item.id === categoria.id
    );

    if (indiceGeral >= 0) {
        adminCategoriesData[indiceGeral] = categoria;
    } else {
        adminCategoriesData.unshift(categoria);
    }

    renderizarCategoriasAdmin();
    atualizarResumoCategorias();
    fecharModalCategoria();
}

function editarCategoria(categoryId) {
    const categoria = adminCategoriesData.find(
        (item) => item.id === categoryId
    );

    if (!categoria) {
        return;
    }

    abrirModalCategoria(categoria);
}

function excluirCategoria(categoryId) {
    const categoria = adminCategoriesData.find(
        (item) => item.id === categoryId
    );

    if (!categoria) {
        return;
    }

    const quantidadeArtigos =
        contarArtigosDaCategoria(categoryId);

    if (quantidadeArtigos > 0) {

    abrirModalConfirmacao({
        titulo: "Categoria não pode ser excluída",
        descricao:
            `Esta categoria possui ${quantidadeArtigos} artigo(s). ` +
            "Mova os artigos para outra categoria antes de excluí-la.",
        confirmarTexto: "Entendi",

        onConfirm() {}
    });

    return;
}

    abrirModalConfirmacao({
    titulo: "Excluir categoria",
    descricao: `Deseja excluir a categoria "${categoria.nome}"? Essa ação não poderá ser desfeita.`,
    confirmarTexto: "Excluir",
    danger: true,

    onConfirm() {
        const categoriasLocais = obterCategoriasLocais().filter(
            (item) => item.id !== categoryId
        );

        salvarCategoriasLocais(categoriasLocais);

        const categoriasExcluidas =
            obterCategoriasExcluidas();

        const novasExcluidas = Array.from(
            new Set([
                ...categoriasExcluidas,
                categoryId
            ])
        );

        localStorage.setItem(
            "Wifire-studio-categorias-excluidas",
            JSON.stringify(novasExcluidas)
        );

        adminCategoriesData = adminCategoriesData.filter(
            (item) => item.id !== categoryId
        );

        renderizarCategoriasAdmin();
        atualizarResumoCategorias();
    }
});

return;
}

function inicializarGerenciamentoCategorias() {
    const newButton = document.getElementById(
        "admin-new-category-button"
    );

    const closeButton = document.getElementById(
        "admin-category-modal-close"
    );

    const cancelButton = document.getElementById(
        "admin-category-cancel-button"
    );

    const form = document.getElementById(
        "admin-category-form"
    );

    const modal = document.getElementById(
        "admin-category-modal"
    );

    const iconInput = document.getElementById(
        "admin-category-icon"
    );

    const categoriesList = document.getElementById(
        "admin-categories-list"
    );

    if (!categoriesList) {
        return;
    }

    if (newButton) {
        newButton.onclick = () => {
            abrirModalCategoria();
        };
    }

    if (closeButton) {
        closeButton.onclick = fecharModalCategoria;
    }

    if (cancelButton) {
        cancelButton.onclick = fecharModalCategoria;
    }

    if (form) {
        form.onsubmit = salvarCategoriaFormulario;
    }

    if (iconInput) {
        iconInput.oninput =
            atualizarPreviewIconeCategoria;
    }

    if (modal) {
        modal.onclick = (event) => {
            if (event.target === modal) {
                fecharModalCategoria();
            }
        };
    }

    categoriesList.onclick = (event) => {
        const actionButton = event.target.closest(
            "[data-category-action]"
        );

        if (!actionButton) {
            return;
        }

        const action =
            actionButton.dataset.categoryAction;

        const categoryId =
            actionButton.dataset.categoryId;

        if (action === "edit") {
            editarCategoria(categoryId);
        }

        if (action === "delete") {
            excluirCategoria(categoryId);
        }
    };

    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            modal &&
            !modal.hidden
        ) {
            fecharModalCategoria();
        }
    });
}

inicializarGerenciamentoCategorias();
carregarCategoriasAdmin();

/* ===================================================
   SELETOR VISUAL DE ÍCONES
=================================================== */

const adminCategoryIcons = [
    "folder",
    "folder_open",
    "article",
    "description",
    "menu_book",
    "library_books",
    "wifi",
    "router",
    "public",
    "language",
    "lock",
    "lock_open",
    "shield",
    "verified_user",
    "security",
    "login",
    "key",
    "person",
    "group",
    "manage_accounts",
    "support_agent",
    "chat",
    "forum",
    "mail",
    "alternate_email",
    "phone",
    "smartphone",
    "computer",
    "devices",
    "cloud",
    "cloud_upload",
    "database",
    "storage",
    "analytics",
    "bar_chart",
    "monitoring",
    "insights",
    "dashboard",
    "settings",
    "tune",
    "construction",
    "build",
    "campaign",
    "notifications",
    "calendar_month",
    "schedule",
    "payments",
    "credit_card",
    "shopping_cart",
    "storefront",
    "location_on",
    "map",
    "image",
    "photo_camera",
    "video_library",
    "play_circle",
    "help",
    "quiz",
    "info",
    "warning",
    "lightbulb",
    "check_circle",
    "task_alt"
];

function renderizarSeletorIcones(filtro = "") {
    const grid = document.getElementById("admin-icon-picker-grid");
    const iconInput = document.getElementById("admin-category-icon");

    if (!grid || !iconInput) {
        return;
    }

    const termo = normalizarTextoAdmin(filtro);

    const iconesFiltrados = adminCategoryIcons.filter((icone) =>
        normalizarTextoAdmin(icone).includes(termo)
    );

    grid.innerHTML = iconesFiltrados
        .map(
            (icone) => `
                <button
                    type="button"
                    class="admin-icon-option ${
                        iconInput.value === icone ? "active" : ""
                    }"
                    data-icon-name="${icone}"
                    title="${icone}"
                >
                    <span class="material-symbols-outlined">
                        ${icone}
                    </span>

                    <span>${icone}</span>
                </button>
            `
        )
        .join("");
}

function selecionarIconeCategoria(nomeIcone) {
    const iconInput = document.getElementById("admin-category-icon");
    const preview = document.getElementById(
        "admin-category-icon-preview-symbol"
    );

    if (iconInput) {
        iconInput.value = nomeIcone;
    }

    if (preview) {
        preview.textContent = nomeIcone;
    }

    renderizarSeletorIcones(
        document.getElementById("admin-icon-picker-search")?.value || ""
    );
}

function inicializarSeletorVisualIcones() {
    const pickerButton = document.getElementById(
        "admin-category-icon-picker-button"
    );

    const picker = document.getElementById("admin-icon-picker");

    const searchInput = document.getElementById(
        "admin-icon-picker-search"
    );

    const grid = document.getElementById("admin-icon-picker-grid");

    if (!pickerButton || !picker || !grid) {
        return;
    }

    pickerButton.onclick = () => {
        picker.hidden = !picker.hidden;

        if (!picker.hidden) {
            renderizarSeletorIcones();

            window.setTimeout(() => {
                searchInput?.focus();
            }, 50);
        }
    };

    if (searchInput) {
        searchInput.oninput = () => {
            renderizarSeletorIcones(searchInput.value);
        };
    }

    grid.onclick = (event) => {
        const option = event.target.closest("[data-icon-name]");

        if (!option) {
            return;
        }

        selecionarIconeCategoria(option.dataset.iconName);
        picker.hidden = true;
    };
}

inicializarSeletorVisualIcones();

/* ===================================================
   GERENCIAMENTO DE USUÁRIOS
=================================================== */

let adminUsersData = [];

const adminDefaultUsers = [
    {
        id: "joao-silva",
        nome: "João Silva",
        email: "joao@Wifire.me",
        role: "gestor",
        permissao: "administrador",
        status: "ativo",
        criadoEm: "10/07/2026",
        permissoesEspecificas: [
            "artigos_visualizar",
            "artigos_criar",
            "artigos_editar",
            "artigos_publicar",
            "artigos_excluir",
            "categorias_visualizar",
            "categorias_editar",
            "categorias_excluir",
            "usuarios_gerenciar",
            "configuracoes_alterar"
        ]
    },
    {
        id: "matheus-oliveira",
        nome: "Matheus Oliveira",
        email: "matheus@Wifire.me",
        role: "membro",
        permissao: "editor",
        status: "ativo",
        criadoEm: "15/07/2026",
        permissoesEspecificas: [
            "artigos_visualizar",
            "artigos_criar",
            "artigos_editar",
            "artigos_publicar",
            "categorias_visualizar"
        ]
    },
    {
        id: "thiago-henrique",
        nome: "Thiago Henrique",
        email: "thiago@Wifire.me",
        role: "membro",
        permissao: "revisor",
        status: "ativo",
        criadoEm: "12/07/2026",
        permissoesEspecificas: [
            "artigos_visualizar",
            "categorias_visualizar"
        ]
    },
    {
        id: "paulo-lopes",
        nome: "Paulo Lopes",
        email: "paulo@Wifire.me",
        role: "membro",
        permissao: "editor",
        status: "desativado",
        criadoEm: "08/07/2026",
        permissoesEspecificas: [
            "artigos_visualizar",
            "artigos_criar",
            "artigos_editar"
        ]
    }
];

function obterUsuariosLocais() {
    try {
        const usuariosSalvos = localStorage.getItem(
            "Wifire-studio-usuarios"
        );

        if (!usuariosSalvos) {
            localStorage.setItem(
                "Wifire-studio-usuarios",
                JSON.stringify(adminDefaultUsers)
            );

            return [...adminDefaultUsers];
        }

        return JSON.parse(usuariosSalvos);
    } catch (erro) {
        console.warn(
            "Não foi possível ler os usuários locais.",
            erro
        );

        return [...adminDefaultUsers];
    }
}

function salvarUsuariosLocais(usuarios) {
    localStorage.setItem(
        "Wifire-studio-usuarios",
        JSON.stringify(usuarios)
    );
}

function formatarTextoUsuario(valor) {
    if (!valor) {
        return "";
    }

    return valor.charAt(0).toUpperCase() + valor.slice(1);
}

function renderizarUsuariosAdmin(usuarios = adminUsersData) {
    const usersList = document.getElementById(
        "admin-users-list"
    );

    const emptyState = document.getElementById(
        "admin-users-empty"
    );

    if (!usersList) {
        return;
    }

    if (!usuarios.length) {
        usersList.innerHTML = "";

        if (emptyState) {
            emptyState.hidden = false;
        }

        return;
    }

    if (emptyState) {
        emptyState.hidden = true;
    }

    usersList.innerHTML = usuarios
        .map(
            (usuario) => `
                <tr>
                    <td>
                        <span class="admin-user-name">
                            ${usuario.nome}
                        </span>
                    </td>

                    <td>
                        <span class="admin-user-email">
                            ${usuario.email}
                        </span>
                    </td>

                    <td>
                        <span class="admin-user-role">
                            ${formatarTextoUsuario(usuario.role)}
                        </span>
                    </td>

                    <td>
                        <span class="admin-user-permission">
                            ${formatarTextoUsuario(usuario.permissao)}
                        </span>
                    </td>

                    <td>
                        <span class="admin-user-status ${usuario.status}">
                            ${formatarTextoUsuario(usuario.status)}
                        </span>
                    </td>

                    <td>
                        ${usuario.criadoEm}
                    </td>

                    <td>
                        <div class="admin-row-actions">

                            <button
                                type="button"
                                class="admin-user-action-button"
                                data-user-action="edit"
                                data-user-id="${usuario.id}"
                            >
                                Editar
                            </button>

                            <button
                                type="button"
                                class="admin-user-action-button ${
                                    usuario.status === "ativo"
                                        ? "danger"
                                        : "activate"
                                }"
                                data-user-action="toggle-status"
                                data-user-id="${usuario.id}"
                            >
                                ${
                                    usuario.status === "ativo"
                                        ? "Desativar"
                                        : "Ativar"
                                }
                            </button>

                        </div>
                    </td>
                </tr>
            `
        )
        .join("");
}

function atualizarResumoUsuarios() {
    const activeTotal = document.getElementById(
        "admin-active-users-total"
    );

    const inactiveTotal = document.getElementById(
        "admin-inactive-users-total"
    );

    const managersTotal = document.getElementById(
        "admin-managers-total"
    );

    const membersTotal = document.getElementById(
        "admin-members-total"
    );

    const ativos = adminUsersData.filter(
        (usuario) => usuario.status === "ativo"
    ).length;

    const desativados = adminUsersData.filter(
        (usuario) => usuario.status === "desativado"
    ).length;

    const gestores = adminUsersData.filter(
        (usuario) => usuario.role === "gestor"
    ).length;

    const membros = adminUsersData.filter(
        (usuario) => usuario.role === "membro"
    ).length;

    if (activeTotal) {
        activeTotal.textContent = ativos;
    }

    if (inactiveTotal) {
        inactiveTotal.textContent = desativados;
    }

    if (managersTotal) {
        managersTotal.textContent = gestores;
    }

    if (membersTotal) {
        membersTotal.textContent = membros;
    }
}

function aplicarFiltrosUsuarios() {
    const searchInput = document.getElementById(
        "admin-users-search"
    );

    const statusFilter = document.getElementById(
        "admin-users-status-filter"
    );

    const roleFilter = document.getElementById(
        "admin-users-role-filter"
    );

    const permissionFilter = document.getElementById(
        "admin-users-permission-filter"
    );

    const termo = normalizarTextoAdmin(
        searchInput?.value.trim() || ""
    );

    const status = statusFilter?.value || "";
    const role = roleFilter?.value || "";
    const permissao = permissionFilter?.value || "";

    const usuariosFiltrados = adminUsersData.filter(
        (usuario) => {
            const textoCompleto = normalizarTextoAdmin(`
                ${usuario.nome}
                ${usuario.email}
            `);

            const correspondeBusca =
                !termo || textoCompleto.includes(termo);

            const correspondeStatus =
                !status || usuario.status === status;

            const correspondeRole =
                !role || usuario.role === role;

            const correspondePermissao =
                !permissao ||
                usuario.permissao === permissao;

            return (
                correspondeBusca &&
                correspondeStatus &&
                correspondeRole &&
                correspondePermissao
            );
        }
    );

    renderizarUsuariosAdmin(usuariosFiltrados);
}

function gerarIdUsuario(nome) {
    const slug = nome
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");

    return `${slug || "novo-usuario"}-${Date.now()}`;
}

function obterPermissoesMarcadasUsuario() {
    return Array.from(
        document.querySelectorAll(
            ".admin-permission-options input[type='checkbox']:checked"
        )
    ).map((checkbox) => checkbox.value);
}

function marcarPermissoesUsuario(permissoes = []) {
    document
        .querySelectorAll(
            ".admin-permission-options input[type='checkbox']"
        )
        .forEach((checkbox) => {
            checkbox.checked = permissoes.includes(
                checkbox.value
            );
        });
}

const permissoesPorPerfilUsuario = {
    administrador: [
        "artigos_visualizar",
        "artigos_criar",
        "artigos_editar",
        "artigos_publicar",
        "artigos_excluir",
        "categorias_visualizar",
        "categorias_editar",
        "categorias_excluir",
        "usuarios_gerenciar",
        "configuracoes_alterar"
    ],

    editor: [
        "artigos_visualizar",
        "artigos_criar",
        "artigos_editar",
        "artigos_publicar",
        "categorias_visualizar",
        "categorias_editar"
    ],

    revisor: [
        "artigos_visualizar",
        "categorias_visualizar"
    ]
};

function aplicarPermissoesDoPerfilUsuario(perfil) {
    const permissoes =
        permissoesPorPerfilUsuario[perfil] || [];

    marcarPermissoesUsuario(permissoes);
}

function inicializarPerfisDePermissaoUsuario() {
    const permissionInputs = document.querySelectorAll(
        'input[name="admin-user-permission"]'
    );

    if (!permissionInputs.length) {
        return;
    }

    permissionInputs.forEach((input) => {
        input.addEventListener("change", () => {
            if (!input.checked) {
                return;
            }

            aplicarPermissoesDoPerfilUsuario(input.value);
        });
    });
}

inicializarPerfisDePermissaoUsuario();

function abrirModalUsuario(usuario = null) {
    const modal = document.getElementById(
        "admin-user-modal"
    );

    const modalTitle = document.getElementById(
        "admin-user-modal-title"
    );

    const idInput = document.getElementById(
        "admin-user-id"
    );

    const nameInput = document.getElementById(
        "admin-user-name"
    );

    const emailInput = document.getElementById(
        "admin-user-email"
    );

    if (
        !modal ||
        !idInput ||
        !nameInput ||
        !emailInput
    ) {
        return;
    }

    if (usuario) {
        if (modalTitle) {
            modalTitle.textContent = "Editar usuário";
        }

        idInput.value = usuario.id;
        nameInput.value = usuario.nome;
        emailInput.value = usuario.email;

        const roleInput = document.querySelector(
            `input[name="admin-user-role"][value="${usuario.role}"]`
        );

        const permissionInput = document.querySelector(
            `input[name="admin-user-permission"][value="${usuario.permissao}"]`
        );

        if (roleInput) {
            roleInput.checked = true;
        }

        if (permissionInput) {
            permissionInput.checked = true;
        }

        marcarPermissoesUsuario(
            usuario.permissoesEspecificas || []
        );
    } else {
        if (modalTitle) {
            modalTitle.textContent = "Novo usuário";
        }

        idInput.value = "";
        nameInput.value = "";
        emailInput.value = "";

        const memberInput = document.querySelector(
            'input[name="admin-user-role"][value="membro"]'
        );

        const editorInput = document.querySelector(
            'input[name="admin-user-permission"][value="editor"]'
        );

        if (memberInput) {
            memberInput.checked = true;
        }

        if (editorInput) {
            editorInput.checked = true;
        }

        aplicarPermissoesDoPerfilUsuario("editor");
    }

    modal.hidden = false;

    window.setTimeout(() => {
        nameInput.focus();
    }, 50);
}

function fecharModalUsuario() {
    const modal = document.getElementById(
        "admin-user-modal"
    );

    const form = document.getElementById(
        "admin-user-form"
    );

    if (modal) {
        modal.hidden = true;
    }

    if (form) {
        form.reset();
    }
}

function salvarUsuarioFormulario(event) {
    event.preventDefault();

    const idInput = document.getElementById(
        "admin-user-id"
    );

    const nameInput = document.getElementById(
        "admin-user-name"
    );

    const emailInput = document.getElementById(
        "admin-user-email"
    );

    const roleInput = document.querySelector(
        'input[name="admin-user-role"]:checked'
    );

    const permissionInput = document.querySelector(
        'input[name="admin-user-permission"]:checked'
    );

    if (
        !idInput ||
        !nameInput ||
        !emailInput ||
        !roleInput ||
        !permissionInput
    ) {
        return;
    }

    const nome = nameInput.value.trim();
    const email = emailInput.value.trim();

    if (!nome || !email) {
        return;
    }

    const usuarioExistente = adminUsersData.find(
        (usuario) => usuario.id === idInput.value
    );

    const usuario = {
        id:
            idInput.value ||
            gerarIdUsuario(nome),
        nome,
        email,
        role: roleInput.value,
        permissao: permissionInput.value,
        status:
            usuarioExistente?.status || "ativo",
        criadoEm:
            usuarioExistente?.criadoEm ||
            new Date().toLocaleDateString("pt-BR"),
        permissoesEspecificas:
            obterPermissoesMarcadasUsuario()
    };

    const indiceExistente = adminUsersData.findIndex(
        (item) => item.id === usuario.id
    );

    if (indiceExistente >= 0) {
        adminUsersData[indiceExistente] = usuario;
    } else {
        adminUsersData.unshift(usuario);
    }

    salvarUsuariosLocais(adminUsersData);

    atualizarResumoUsuarios();
    aplicarFiltrosUsuarios();
    fecharModalUsuario();
}

function alternarStatusUsuario(usuarioId) {
    adminUsersData = adminUsersData.map((usuario) => {
        if (usuario.id !== usuarioId) {
            return usuario;
        }

        return {
            ...usuario,
            status:
                usuario.status === "ativo"
                    ? "desativado"
                    : "ativo"
        };
    });

    salvarUsuariosLocais(adminUsersData);
    atualizarResumoUsuarios();
    aplicarFiltrosUsuarios();
}

function editarUsuario(usuarioId) {
    const usuario = adminUsersData.find(
        (item) => item.id === usuarioId
    );

    if (!usuario) {
        return;
    }

    abrirModalUsuario(usuario);
}

function inicializarGerenciamentoUsuarios() {
    const usersList = document.getElementById(
        "admin-users-list"
    );

    if (!usersList) {
        return;
    }

    const newButton = document.getElementById(
        "admin-new-user-button"
    );

    const closeButton = document.getElementById(
        "admin-user-modal-close"
    );

    const cancelButton = document.getElementById(
        "admin-user-cancel-button"
    );

    const modal = document.getElementById(
        "admin-user-modal"
    );

    const form = document.getElementById(
        "admin-user-form"
    );

    const searchInput = document.getElementById(
        "admin-users-search"
    );

    const statusFilter = document.getElementById(
        "admin-users-status-filter"
    );

    const roleFilter = document.getElementById(
        "admin-users-role-filter"
    );

    const permissionFilter = document.getElementById(
        "admin-users-permission-filter"
    );

    adminUsersData = obterUsuariosLocais();

    renderizarUsuariosAdmin();
    atualizarResumoUsuarios();

    if (newButton) {
        newButton.onclick = () => {
            abrirModalUsuario();
        };
    }

    if (closeButton) {
        closeButton.onclick = fecharModalUsuario;
    }

    if (cancelButton) {
        cancelButton.onclick = fecharModalUsuario;
    }

    if (form) {
        form.onsubmit = salvarUsuarioFormulario;
    }

    if (searchInput) {
        searchInput.oninput = aplicarFiltrosUsuarios;
    }

    if (statusFilter) {
        statusFilter.onchange = aplicarFiltrosUsuarios;
    }

    if (roleFilter) {
        roleFilter.onchange = aplicarFiltrosUsuarios;
    }

    if (permissionFilter) {
        permissionFilter.onchange =
            aplicarFiltrosUsuarios;
    }

    usersList.onclick = (event) => {
        const actionButton = event.target.closest(
            "[data-user-action]"
        );

        if (!actionButton) {
            return;
        }

        const action = actionButton.dataset.userAction;
        const userId = actionButton.dataset.userId;

        if (action === "edit") {
            editarUsuario(userId);
        }

        if (action === "toggle-status") {
            alternarStatusUsuario(userId);
        }
    };

    if (modal) {
        modal.onclick = (event) => {
            if (event.target === modal) {
                fecharModalUsuario();
            }
        };
    }

    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            modal &&
            !modal.hidden
        ) {
            fecharModalUsuario();
        }
    });
}

inicializarGerenciamentoUsuarios();

/* ===================================================
   CONFIGURAÇÕES DO WI​FIRE STUDIO
=================================================== */

const adminSettingsStorageKey = "Wifire-studio-configuracoes";

let adminSettingsArticles = [];
let adminRecentSelectedArticles = [];
let adminPopularSelectedArticles = [];

const adminDefaultSettings = {
    geral: {
        nomeCentral: "Central de Ajuda Wifire",
        urlPublica: "",
        emailSuporte: "atendimento@Wifire.me",
        idiomaPadrao: "pt-BR",
        versao: "4.2.1"
    },

    aparencia: {
        temaPainel: "light"
    },

    conteudo: {
        statusPadrao: "rascunho",
        visibilidadePadrao: "publico",
        exigirCategoria: true,
        exibirTempoLeitura: true,
        exibirRelacionados: true,
        permitirAvaliacoes: true,

        recentes: {
            exibir: true,
            modo: "automatic",
            artigos: []
        },

        populares: {
            exibir: true,
            modo: "automatic",
            artigos: []
        }
    },

    seo: {
        titulo: "Central de Ajuda Wifire",
        descricao: "",
        urlBase: "",
        imagemCompartilhamento: "",
        permitirIndexacao: true,
        sitemap: true,
        urlsAmigaveis: true
    },

    seguranca: {
        duracaoSessao: "60",
        tempoInatividade: "30",
        confirmarExclusoes: true,
        registrarAcoes: true,
        loginCorporativo: false,
        exigirMfa: false
    }
};

/* ===================================================
   LEITURA E SALVAMENTO
=================================================== */

function obterConfiguracoesAdmin() {
    try {
        const configuracoesSalvas = localStorage.getItem(
            adminSettingsStorageKey
        );

        if (!configuracoesSalvas) {
            return structuredClone(adminDefaultSettings);
        }

        const configuracoes = JSON.parse(configuracoesSalvas);

        return {
            geral: {
                ...adminDefaultSettings.geral,
                ...configuracoes.geral
            },

            aparencia: {
                ...adminDefaultSettings.aparencia,
                ...configuracoes.aparencia
            },

            conteudo: {
                ...adminDefaultSettings.conteudo,
                ...configuracoes.conteudo,

                recentes: {
                    ...adminDefaultSettings.conteudo.recentes,
                    ...configuracoes.conteudo?.recentes
                },

                populares: {
                    ...adminDefaultSettings.conteudo.populares,
                    ...configuracoes.conteudo?.populares
                }
            },

            seo: {
                ...adminDefaultSettings.seo,
                ...configuracoes.seo
            },

            seguranca: {
                ...adminDefaultSettings.seguranca,
                ...configuracoes.seguranca
            }
        };
    } catch (erro) {
        console.warn(
            "Não foi possível ler as configurações salvas.",
            erro
        );

        return structuredClone(adminDefaultSettings);
    }
}

function salvarConfiguracoesAdmin(configuracoes) {
    localStorage.setItem(
        adminSettingsStorageKey,
        JSON.stringify(configuracoes)
    );
}

/* ===================================================
   ABAS INTERNAS
=================================================== */

function abrirAbaConfiguracoes(nomeAba) {
    const botoes = document.querySelectorAll(
        "[data-settings-tab]"
    );

    const paineis = document.querySelectorAll(
        "[data-settings-panel]"
    );

    botoes.forEach((botao) => {
        const ativa =
            botao.dataset.settingsTab === nomeAba;

        botao.classList.toggle("active", ativa);
    });

    paineis.forEach((painel) => {
        const ativo =
            painel.dataset.settingsPanel === nomeAba;

        painel.hidden = !ativo;
        painel.classList.toggle("active", ativo);
    });

    localStorage.setItem(
        "Wifire-studio-settings-tab",
        nomeAba
    );
}

function inicializarAbasConfiguracoes() {
    const botoes = document.querySelectorAll(
        "[data-settings-tab]"
    );

    if (!botoes.length) {
        return;
    }

    botoes.forEach((botao) => {
        botao.onclick = () => {
            abrirAbaConfiguracoes(
                botao.dataset.settingsTab
            );
        };
    });

    const abaSalva = localStorage.getItem(
        "Wifire-studio-settings-tab"
    );

    abrirAbaConfiguracoes(abaSalva || "geral");
}

/* ===================================================
   MENSAGEM DE CONFIGURAÇÕES
=================================================== */

function mostrarMensagemConfiguracoes(
    texto,
    tipo = "success"
) {
    const mensagem = document.getElementById(
        "admin-settings-message"
    );

    if (!mensagem) {
        return;
    }

    mensagem.hidden = false;
    mensagem.textContent = texto;
    mensagem.dataset.type = tipo;

    window.clearTimeout(
        mostrarMensagemConfiguracoes.timeoutId
    );

    mostrarMensagemConfiguracoes.timeoutId =
        window.setTimeout(() => {
            mensagem.hidden = true;
        }, 3500);
}

/* ===================================================
   TEMA DO PAINEL
=================================================== */

function resolverTemaAdmin(tema) {
    if (tema !== "system") {
        return tema;
    }

    return window.matchMedia(
        "(prefers-color-scheme: dark)"
    ).matches
        ? "dark"
        : "light";
}

function aplicarTemaAdmin(tema) {
    const temaResolvido = resolverTemaAdmin(tema);

    document.documentElement.dataset.adminTheme =
        temaResolvido;

    document.body.classList.toggle(
        "admin-dark-theme",
        temaResolvido === "dark"
    );

    localStorage.setItem(
        "Wifire-studio-tema-painel",
        tema
    );
}

function inicializarTemaAdmin() {
    const temaSalvo =
        localStorage.getItem(
            "Wifire-studio-tema-painel"
        ) || "light";

    aplicarTemaAdmin(temaSalvo);

    const consultaSistema = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    consultaSistema.addEventListener?.(
        "change",
        () => {
            const temaAtual = localStorage.getItem(
                "Wifire-studio-tema-painel"
            );

            if (temaAtual === "system") {
                aplicarTemaAdmin("system");
            }
        }
    );
}

/* ===================================================
   COLETA DOS CAMPOS
=================================================== */

function obterRadioMarcado(nome, valorPadrao = "") {
    return (
        document.querySelector(
            `input[name="${nome}"]:checked`
        )?.value || valorPadrao
    );
}

function coletarConfiguracoesFormulario() {
    return {
        geral: {
            nomeCentral:
                document.getElementById(
                    "settings-site-name"
                )?.value.trim() || "",

            urlPublica:
                document.getElementById(
                    "settings-public-url"
                )?.value.trim() || window.location.origin,

            emailSuporte:
                document.getElementById(
                    "settings-support-email"
                )?.value.trim() || "",

            idiomaPadrao:
                document.getElementById(
                    "settings-default-language"
                )?.value || "pt-BR",

            versao: "4.2.1"
        },

        aparencia: {
            temaPainel: obterRadioMarcado(
                "settings-admin-theme",
                "light"
            )
        },

        conteudo: {
            statusPadrao:
                document.getElementById(
                    "settings-default-status"
                )?.value || "rascunho",

            visibilidadePadrao:
                document.getElementById(
                    "settings-default-visibility"
                )?.value || "publico",

            exigirCategoria: Boolean(
                document.getElementById(
                    "settings-require-category"
                )?.checked
            ),

            exibirTempoLeitura: Boolean(
                document.getElementById(
                    "settings-show-reading-time"
                )?.checked
            ),

            exibirRelacionados: Boolean(
                document.getElementById(
                    "settings-show-related"
                )?.checked
            ),

            permitirAvaliacoes: Boolean(
                document.getElementById(
                    "settings-enable-feedback"
                )?.checked
            ),

            recentes: {
                exibir: Boolean(
                    document.getElementById(
                        "settings-recent-enabled"
                    )?.checked
                ),

                modo: obterRadioMarcado(
                    "settings-recent-mode",
                    "automatic"
                ),

                artigos:
                    adminRecentSelectedArticles.map(
                        (artigo) => artigo.id
                    )
            },

            populares: {
                exibir: Boolean(
                    document.getElementById(
                        "settings-popular-enabled"
                    )?.checked
                ),

                modo: obterRadioMarcado(
                    "settings-popular-mode",
                    "automatic"
                ),

                artigos:
                    adminPopularSelectedArticles.map(
                        (artigo) => artigo.id
                    )
            }
        },

        seo: {
        titulo:
                document.getElementById(
            "settings-seo-title"
                )?.value.trim() || "",

            descricao:
                document.getElementById(
            "settings-seo-description"
                )?.value.trim() || ""
},

        seguranca: {
            duracaoSessao:
                document.getElementById(
                    "settings-session-duration"
                )?.value || "60",

            tempoInatividade:
                document.getElementById(
                    "settings-inactivity-time"
                )?.value || "30",

            confirmarExclusoes: Boolean(
                document.getElementById(
                    "settings-confirm-delete"
                )?.checked
            ),

            registrarAcoes: Boolean(
                document.getElementById(
                    "settings-log-actions"
                )?.checked
            ),

            loginCorporativo: Boolean(
                document.getElementById(
                    "settings-corporate-login"
                )?.checked
            ),

            exigirMfa: Boolean(
                document.getElementById(
                    "settings-require-mfa"
                )?.checked
            )
        }
    };
}

/* ===================================================
   PREENCHIMENTO DOS CAMPOS
=================================================== */

function definirValorCampo(id, valor) {
    const campo = document.getElementById(id);

    if (campo) {
        campo.value = valor ?? "";
    }
}

function definirCheckbox(id, marcado) {
    const campo = document.getElementById(id);

    if (campo) {
        campo.checked = Boolean(marcado);
    }
}

function definirRadio(nome, valor) {
    const radio = document.querySelector(
        `input[name="${nome}"][value="${valor}"]`
    );

    if (radio) {
        radio.checked = true;
    }
}

function preencherFormularioConfiguracoes(
    configuracoes
) {
    definirValorCampo(
        "settings-site-name",
        configuracoes.geral.nomeCentral
    );

    definirValorCampo(
        "settings-public-url",
        configuracoes.geral.urlPublica
    );

    definirValorCampo(
        "settings-support-email",
        configuracoes.geral.emailSuporte
    );

    definirValorCampo(
        "settings-default-language",
        configuracoes.geral.idiomaPadrao
    );

    const versionElement = document.getElementById(
    "settings-version"
    );

    if (versionElement) {
    versionElement.textContent =
        configuracoes.geral.versao || "4.2.1";
    }

    definirRadio(
        "settings-admin-theme",
        configuracoes.aparencia.temaPainel
    );

    definirValorCampo(
        "settings-default-status",
        configuracoes.conteudo.statusPadrao
    );

    definirValorCampo(
        "settings-default-visibility",
        configuracoes.conteudo.visibilidadePadrao
    );

    definirCheckbox(
        "settings-require-category",
        configuracoes.conteudo.exigirCategoria
    );

    definirCheckbox(
        "settings-show-reading-time",
        configuracoes.conteudo.exibirTempoLeitura
    );

    definirCheckbox(
        "settings-show-related",
        configuracoes.conteudo.exibirRelacionados
    );

    definirCheckbox(
        "settings-enable-feedback",
        configuracoes.conteudo.permitirAvaliacoes
    );

    definirCheckbox(
        "settings-recent-enabled",
        configuracoes.conteudo.recentes.exibir
    );

    definirRadio(
        "settings-recent-mode",
        configuracoes.conteudo.recentes.modo
    );

    definirCheckbox(
        "settings-popular-enabled",
        configuracoes.conteudo.populares.exibir
    );

    definirRadio(
        "settings-popular-mode",
        configuracoes.conteudo.populares.modo
    );

    definirValorCampo(
        "settings-seo-title",
        configuracoes.seo.titulo
    );

    definirValorCampo(
        "settings-seo-description",
        configuracoes.seo.descricao
    );

    definirValorCampo(
        "settings-session-duration",
        configuracoes.seguranca.duracaoSessao
    );

    definirValorCampo(
        "settings-inactivity-time",
        configuracoes.seguranca.tempoInatividade
    );

    definirCheckbox(
        "settings-confirm-delete",
        configuracoes.seguranca.confirmarExclusoes
    );

    definirCheckbox(
        "settings-log-actions",
        configuracoes.seguranca.registrarAcoes
    );

    definirCheckbox(
        "settings-corporate-login",
        configuracoes.seguranca.loginCorporativo
    );

    definirCheckbox(
        "settings-require-mfa",
        configuracoes.seguranca.exigirMfa
    );

    aplicarTemaAdmin(
        configuracoes.aparencia.temaPainel
    );

    atualizarExibicaoModosHome();
}

/* ===================================================
   CARREGAMENTO DOS ARTIGOS
=================================================== */

async function carregarArtigosConfiguracoes() {
    const settingsLayout = document.querySelector(
        ".admin-settings-layout"
    );

    if (!settingsLayout) {
        return;
    }

    try {
        const resposta = await fetch(
            "../data/artigos.json"
        );

        if (!resposta.ok) {
            throw new Error(
                "Não foi possível carregar os artigos."
            );
        }

        const dados = await resposta.json();

        const artigosLocais = JSON.parse(
            localStorage.getItem(
                "Wifire-studio-artigos"
            ) || "[]"
        );

        const artigosExcluidos = JSON.parse(
            localStorage.getItem(
                "Wifire-studio-artigos-excluidos"
            ) || "[]"
        );

        const artigosMesclados = dados.artigos
            .filter(
                (artigo) =>
                    !artigosExcluidos.includes(
                        artigo.id
                    )
            )
            .map((artigo) => ({
                ...artigo,
                status:
                    artigo.status || "publicado",
                visibilidade:
                    artigo.visibilidade || "publico"
            }));

        artigosLocais.forEach((artigoLocal) => {
            const indiceExistente =
                artigosMesclados.findIndex(
                    (artigo) =>
                        artigo.id === artigoLocal.id
                );

            if (indiceExistente >= 0) {
                artigosMesclados[indiceExistente] = {
                    ...artigosMesclados[indiceExistente],
                    ...artigoLocal
                };
            } else {
                artigosMesclados.push(artigoLocal);
            }
        });

        adminSettingsArticles =
            artigosMesclados.filter(
                (artigo) =>
                    artigo.status === "publicado" &&
                    artigo.visibilidade === "publico"
            );

        restaurarArtigosSelecionadosConfiguracoes();

    } catch (erro) {
        console.error(
            "Erro ao carregar artigos das configurações:",
            erro
        );

        mostrarMensagemConfiguracoes(
            "Não foi possível carregar os artigos disponíveis.",
            "error"
        );
    }
}

/* ===================================================
   MODO AUTOMÁTICO OU MANUAL
=================================================== */

function atualizarExibicaoModosHome() {
    const recentMode = obterRadioMarcado(
        "settings-recent-mode",
        "automatic"
    );

    const popularMode = obterRadioMarcado(
        "settings-popular-mode",
        "automatic"
    );

    const recentManual = document.getElementById(
        "settings-recent-manual"
    );

    const popularManual = document.getElementById(
        "settings-popular-manual"
    );

    if (recentManual) {
        recentManual.hidden =
            recentMode !== "manual";
    }

    if (popularManual) {
        popularManual.hidden =
            popularMode !== "manual";
    }
}

function inicializarModosHome() {
    document
        .querySelectorAll(
            'input[name="settings-recent-mode"], ' +
            'input[name="settings-popular-mode"]'
        )
        .forEach((radio) => {
            radio.onchange =
                atualizarExibicaoModosHome;
        });

    atualizarExibicaoModosHome();
}

/* ===================================================
   SELEÇÃO MANUAL DOS ARTIGOS
=================================================== */

function obterListaSelecionadaHome(tipo) {
    return tipo === "recent"
        ? adminRecentSelectedArticles
        : adminPopularSelectedArticles;
}

function definirListaSelecionadaHome(
    tipo,
    artigos
) {
    if (tipo === "recent") {
        adminRecentSelectedArticles = artigos;
    } else {
        adminPopularSelectedArticles = artigos;
    }
}

function obterElementosSelecaoHome(tipo) {
    return {
        input: document.getElementById(
            `settings-${tipo}-search`
        ),

        resultados: document.getElementById(
            `settings-${tipo}-results`
        ),

        selecionados: document.getElementById(
            `settings-${tipo}-selected`
        )
    };
}

function renderizarResultadosBuscaHome(
    tipo,
    termo
) {
    const { resultados } =
        obterElementosSelecaoHome(tipo);

    if (!resultados) {
        return;
    }

    const listaSelecionada =
        obterListaSelecionadaHome(tipo);

    const idsSelecionados = listaSelecionada.map(
        (artigo) => artigo.id
    );

    const termoNormalizado =
        normalizarTextoAdmin(termo);

    if (!termoNormalizado) {
        resultados.hidden = true;
        resultados.innerHTML = "";
        return;
    }

    const artigosEncontrados =
        adminSettingsArticles
            .filter((artigo) => {
                const texto = normalizarTextoAdmin(`
                    ${artigo.titulo}
                    ${artigo.categoria}
                    ${artigo.resumo}
                `);

                return (
                    texto.includes(termoNormalizado) &&
                    !idsSelecionados.includes(
                        artigo.id
                    )
                );
            })
            .slice(0, 8);

    if (!artigosEncontrados.length) {
        resultados.innerHTML = `
            <div class="admin-editor-empty-text">
                Nenhum artigo público e publicado encontrado.
            </div>
        `;

        resultados.hidden = false;
        return;
    }

    resultados.innerHTML = artigosEncontrados
        .map(
            (artigo) => `
                <button
                    type="button"
                    class="admin-article-search-result"
                    data-home-add-article="${artigo.id}"
                    data-home-type="${tipo}"
                >
                    <span>
                        <strong>${artigo.titulo}</strong>
                        <small>
                            ${artigo.categoria || "Sem categoria"}
                        </small>
                    </span>

                    <span>Adicionar</span>
                </button>
            `
        )
        .join("");

    resultados.hidden = false;
}

function renderizarArtigosSelecionadosHome(tipo) {
    const { selecionados } =
        obterElementosSelecaoHome(tipo);

    if (!selecionados) {
        return;
    }

    const listaSelecionada =
        obterListaSelecionadaHome(tipo);

    if (!listaSelecionada.length) {
        selecionados.innerHTML = `
            <p class="admin-editor-empty-text">
                Nenhum artigo selecionado.
            </p>
        `;

        return;
    }

    selecionados.innerHTML = listaSelecionada
        .map(
            (artigo, index) => `
                <div class="admin-selected-home-article">

                    <span class="admin-selected-home-article-index">
                        ${index + 1}
                    </span>

                    <div class="admin-selected-home-article-content">
                        <strong>${artigo.titulo}</strong>

                        <small>
                            ${artigo.categoria || "Sem categoria"}
                        </small>
                    </div>

                    <div class="admin-selected-home-article-actions">

                        <button
                            type="button"
                            data-home-action="up"
                            data-home-type="${tipo}"
                            data-home-index="${index}"
                            aria-label="Mover artigo para cima"
                            ${index === 0 ? "disabled" : ""}
                        >
                            <span class="material-symbols-outlined">
                                arrow_upward
                            </span>
                        </button>

                        <button
                            type="button"
                            data-home-action="down"
                            data-home-type="${tipo}"
                            data-home-index="${index}"
                            aria-label="Mover artigo para baixo"
                            ${
                                index === listaSelecionada.length - 1
                                    ? "disabled"
                                    : ""
                            }
                        >
                            <span class="material-symbols-outlined">
                                arrow_downward
                            </span>
                        </button>

                        <button
                            type="button"
                            data-home-action="remove"
                            data-home-type="${tipo}"
                            data-home-index="${index}"
                            aria-label="Remover artigo"
                        >
                            <span class="material-symbols-outlined">
                                delete
                            </span>
                        </button>

                    </div>

                </div>
            `
        )
        .join("");
}

function adicionarArtigoSelecaoHome(
    tipo,
    artigoId
) {
    const listaSelecionada =
        obterListaSelecionadaHome(tipo);

    if (listaSelecionada.length >= 5) {
        mostrarMensagemConfiguracoes(
            "O limite máximo é de 5 artigos.",
            "error"
        );

        return;
    }

    const artigo = adminSettingsArticles.find(
        (item) => item.id === artigoId
    );

    if (!artigo) {
        return;
    }

    if (
        listaSelecionada.some(
            (item) => item.id === artigoId
        )
    ) {
        return;
    }

    definirListaSelecionadaHome(tipo, [
        ...listaSelecionada,
        artigo
    ]);

    const elementos =
        obterElementosSelecaoHome(tipo);

    if (elementos.input) {
        elementos.input.value = "";
    }

    if (elementos.resultados) {
        elementos.resultados.hidden = true;
    }

    renderizarArtigosSelecionadosHome(tipo);
}

function moverArtigoSelecaoHome(
    tipo,
    indice,
    direcao
) {
    const lista = [
        ...obterListaSelecionadaHome(tipo)
    ];

    const novoIndice =
        direcao === "up"
            ? indice - 1
            : indice + 1;

    if (
        novoIndice < 0 ||
        novoIndice >= lista.length
    ) {
        return;
    }

    [lista[indice], lista[novoIndice]] = [
        lista[novoIndice],
        lista[indice]
    ];

    definirListaSelecionadaHome(tipo, lista);
    renderizarArtigosSelecionadosHome(tipo);
}

function removerArtigoSelecaoHome(tipo, indice) {
    const lista =
        obterListaSelecionadaHome(tipo).filter(
            (_, itemIndex) =>
                itemIndex !== indice
        );

    definirListaSelecionadaHome(tipo, lista);
    renderizarArtigosSelecionadosHome(tipo);
}

function restaurarArtigosSelecionadosConfiguracoes() {
    const configuracoes = obterConfiguracoesAdmin();

    adminRecentSelectedArticles =
        configuracoes.conteudo.recentes.artigos
            .map((artigoId) =>
                adminSettingsArticles.find(
                    (artigo) =>
                        artigo.id === artigoId
                )
            )
            .filter(Boolean)
            .slice(0, 5);

    adminPopularSelectedArticles =
        configuracoes.conteudo.populares.artigos
            .map((artigoId) =>
                adminSettingsArticles.find(
                    (artigo) =>
                        artigo.id === artigoId
                )
            )
            .filter(Boolean)
            .slice(0, 5);

    renderizarArtigosSelecionadosHome(
        "recent"
    );

    renderizarArtigosSelecionadosHome(
        "popular"
    );
}

function inicializarSelecaoArtigosHome() {
    ["recent", "popular"].forEach((tipo) => {
        const {
            input,
            resultados,
            selecionados
        } = obterElementosSelecaoHome(tipo);

        if (input) {
            input.oninput = () => {
                renderizarResultadosBuscaHome(
                    tipo,
                    input.value
                );
            };

            input.onfocus = () => {
                if (input.value.trim()) {
                    renderizarResultadosBuscaHome(
                        tipo,
                        input.value
                    );
                }
            };
        }

        if (resultados) {
            resultados.onclick = (event) => {
                const botao = event.target.closest(
                    "[data-home-add-article]"
                );

                if (!botao) {
                    return;
                }

                adicionarArtigoSelecaoHome(
                    botao.dataset.homeType,
                    botao.dataset.homeAddArticle
                );
            };
        }

        if (selecionados) {
            selecionados.onclick = (event) => {
                const botao = event.target.closest(
                    "[data-home-action]"
                );

                if (!botao) {
                    return;
                }

                const indice = Number(
                    botao.dataset.homeIndex
                );

                const acao =
                    botao.dataset.homeAction;

                const tipoLista =
                    botao.dataset.homeType;

                if (acao === "remove") {
                    removerArtigoSelecaoHome(
                        tipoLista,
                        indice
                    );
                }

                if (
                    acao === "up" ||
                    acao === "down"
                ) {
                    moverArtigoSelecaoHome(
                        tipoLista,
                        indice,
                        acao
                    );
                }
            };
        }
    });

    document.addEventListener("click", (event) => {
        ["recent", "popular"].forEach((tipo) => {
            const {
                input,
                resultados
            } = obterElementosSelecaoHome(tipo);

            if (
                resultados &&
                input &&
                !resultados.contains(event.target) &&
                !input.contains(event.target)
            ) {
                resultados.hidden = true;
            }
        });
    });
}

/* ===================================================
   SALVAR E RESTAURAR PADRÕES
=================================================== */

function validarConfiguracoesAdmin(
    configuracoes
) {
    if (!configuracoes.geral.nomeCentral) {
        mostrarMensagemConfiguracoes(
            "Informe o nome da Central.",
            "error"
        );

        abrirAbaConfiguracoes("geral");

        document.getElementById(
            "settings-site-name"
        )?.focus();

        return false;
    }

    if (!configuracoes.geral.emailSuporte) {
        mostrarMensagemConfiguracoes(
            "Informe o e-mail de atendimento.",
            "error"
        );

        abrirAbaConfiguracoes("geral");

        document.getElementById(
            "settings-support-email"
        )?.focus();

        return false;
    }

    if (
        configuracoes.conteudo.recentes.modo ===
            "manual" &&
        configuracoes.conteudo.recentes.artigos
            .length > 5
    ) {
        mostrarMensagemConfiguracoes(
            "Selecione no máximo 5 artigos recentes.",
            "error"
        );

        return false;
    }

    if (
        configuracoes.conteudo.populares.modo ===
            "manual" &&
        configuracoes.conteudo.populares.artigos
            .length > 5
    ) {
        mostrarMensagemConfiguracoes(
            "Selecione no máximo 5 artigos populares.",
            "error"
        );

        return false;
    }

    return true;
}

function salvarFormularioConfiguracoes() {
    const configuracoes =
        coletarConfiguracoesFormulario();

    if (!validarConfiguracoesAdmin(configuracoes)) {
        return;
    }

    salvarConfiguracoesAdmin(configuracoes);

    aplicarTemaAdmin(
        configuracoes.aparencia.temaPainel
    );

    mostrarMensagemConfiguracoes(
        "Configurações salvas com sucesso."
    );
}

function restaurarPadroesConfiguracoes() {
    abrirModalConfirmacao({
        titulo: "Restaurar configurações",
        descricao:
            "Deseja restaurar todas as configurações para os valores padrão? As alterações atuais serão perdidas.",
        confirmarTexto: "Restaurar",
        danger: true,

        onConfirm() {
            const padroes =
                structuredClone(adminDefaultSettings);

            adminRecentSelectedArticles = [];
            adminPopularSelectedArticles = [];

            salvarConfiguracoesAdmin(padroes);
            preencherFormularioConfiguracoes(padroes);

            renderizarArtigosSelecionadosHome(
                "recent"
            );

            renderizarArtigosSelecionadosHome(
                "popular"
            );

            mostrarMensagemConfiguracoes(
                "Configurações padrão restauradas."
            );
        }
    });
}

/* ===================================================
   URL PÚBLICA E SEO
=================================================== */

function obterUrlPublicaCentral() {
    const urlAtual = new URL(window.location.href);

    const caminhoBase = urlAtual.pathname.includes("/admin/")
        ? urlAtual.pathname.split("/admin/")[0]
        : "";

    return `${urlAtual.origin}${caminhoBase}/`;
}

function atualizarUrlPublicaConfiguracoes() {
    const campoUrl = document.getElementById(
        "settings-public-url"
    );

    const previewUrl = document.getElementById(
        "settings-seo-preview-url"
    );

    const url = obterUrlPublicaCentral();

    if (campoUrl) {
        campoUrl.value = url;
    }

    if (previewUrl) {
        previewUrl.textContent = url
            .replace(/^https?:\/\//, "")
            .replace(/\/$/, "");
    }
}

function copiarUrlPublica() {
    const campo = document.getElementById(
        "settings-public-url"
    );

    if (!campo) return;

    navigator.clipboard.writeText(campo.value);

    mostrarMensagemConfiguracoes(
        "Link público copiado."
    );
}

function atualizarPreviewSeo() {
    const titulo = document.getElementById(
        "settings-seo-title"
    );

    const descricao = document.getElementById(
        "settings-seo-description"
    );

    const tituloPreview = document.getElementById(
        "settings-seo-preview-title"
    );

    const descricaoPreview =
        document.getElementById(
            "settings-seo-preview-description"
        );

    if (tituloPreview) {
        tituloPreview.textContent =
            titulo?.value.trim() ||
            "Central de Ajuda Wifire";
    }

    if (descricaoPreview) {
        descricaoPreview.textContent =
            descricao?.value.trim() ||
            "Encontre guias, tutoriais e respostas sobre a plataforma Wifire.";
    }
}

function inicializarSeo() {
    atualizarUrlPublicaConfiguracoes();

    atualizarPreviewSeo();

    document
        .getElementById("settings-copy-public-url")
        ?.addEventListener(
            "click",
            copiarUrlPublica
        );

    document
        .getElementById("settings-seo-title")
        ?.addEventListener(
            "input",
            atualizarPreviewSeo
        );

    document
        .getElementById(
            "settings-seo-description"
        )
        ?.addEventListener(
            "input",
            atualizarPreviewSeo
        );
}

/* ===================================================
   INICIALIZAÇÃO
=================================================== */

function inicializarConfiguracoesAdmin() {
    const settingsLayout = document.querySelector(
        ".admin-settings-layout"
    );

    if (!settingsLayout) {
        return;
    }

    const salvarButton = document.getElementById(
        "admin-settings-save-button"
    );

    const resetButton = document.getElementById(
        "admin-settings-reset-button"
    );

    const configuracoes =
        obterConfiguracoesAdmin();

    preencherFormularioConfiguracoes(
        configuracoes
    );

    inicializarSeo();
    inicializarAbasConfiguracoes();
    inicializarModosHome();
    inicializarSelecaoArtigosHome();
    carregarArtigosConfiguracoes();

    document
        .querySelectorAll(
            'input[name="settings-admin-theme"]'
        )
        .forEach((radio) => {
            radio.onchange = () => {
                if (radio.checked) {
                    aplicarTemaAdmin(
                        radio.value
                    );
                }
            };
        });

    if (salvarButton) {
        salvarButton.onclick =
            salvarFormularioConfiguracoes;
    }

    if (resetButton) {
        resetButton.onclick =
            restaurarPadroesConfiguracoes;
    }
}

inicializarTemaAdmin();
inicializarConfiguracoesAdmin();

/*===================================================*/

function secaoOpcionalPossuiConteudo(sectionId) {
    switch (sectionId) {
        case "optional-section-prerequisites":
            return Array.from(
                document.querySelectorAll("#prerequisites-list input")
            ).some((input) => input.value.trim() !== "");

        case "optional-section-steps":
            return Array.from(
                document.querySelectorAll("#steps-list textarea")
            ).some((textarea) => textarea.value.trim() !== "");

        case "optional-section-tip":
            return Boolean(
                document.getElementById("article-tip")?.value.trim()
            );

        case "optional-section-faq":
            return Array.from(
                document.querySelectorAll(".admin-faq-editor-item")
            ).some((item) => {
                const pergunta =
                    item.querySelector("input")?.value.trim() || "";

                const resposta =
                    item.querySelector("textarea")?.value.trim() || "";

                return pergunta !== "" || resposta !== "";
            });

        case "optional-section-next-steps":
            return Boolean(
                document
                    .getElementById("article-next-steps")
                    ?.value.trim()
            );

        default:
            return false;
    }
}

function limparConteudoSecaoOpcional(sectionId) {
    switch (sectionId) {
        case "optional-section-prerequisites": {
            const list = document.getElementById("prerequisites-list");

            if (list) {
                list.innerHTML = "";
            }

            break;
        }

        case "optional-section-steps": {
            const list = document.getElementById("steps-list");

            if (list) {
                list.innerHTML = "";
            }

            break;
        }

        case "optional-section-tip": {
            const tipInput = document.getElementById("article-tip");

            if (tipInput) {
                tipInput.value = "";
            }

            break;
        }

        case "optional-section-faq": {
            const faqList = document.getElementById("faq-editor-list");

            if (faqList) {
                faqList.innerHTML = "";
            }

            break;
        }

        case "optional-section-next-steps": {
            const nextStepsInput = document.getElementById(
                "article-next-steps"
            );

            if (nextStepsInput) {
                nextStepsInput.value = "";
            }

            break;
        }
    }
}

/* =======================================================
   CONTROLE DAS SEÇÕES OPCIONAIS
======================================================= */

function configurarSecoesOpcionais() {
    const checkboxes = document.querySelectorAll(
        ".optional-section-checkbox"
    );

    if (!checkboxes.length) {
        return;
    }

    checkboxes.forEach((checkbox) => {
        const sectionId = checkbox.dataset.sectionTarget;
        const section = document.getElementById(sectionId);

        if (!section) {
            return;
        }

        function atualizarVisibilidade() {
        section.hidden = !checkbox.checked;
        }

        checkbox.atualizarVisibilidade = atualizarVisibilidade;
        atualizarVisibilidade();

        checkbox.addEventListener("change", () => {
    if (
        !checkbox.checked &&
        secaoOpcionalPossuiConteudo(sectionId)
    ) {
        abrirModalConfirmacao({
    titulo: "Remover seção",
    descricao:
        "Todo o conteúdo preenchido nesta seção será apagado. Deseja continuar?",
    confirmarTexto: "Remover",
    danger: true,

    onConfirm() {
    checkbox.checked = false;
    limparConteudoSecaoOpcional(sectionId);
    atualizarVisibilidade();
}
});

checkbox.checked = true;
atualizarVisibilidade();
return;
    }

    atualizarVisibilidade();
});
    });
}

document.addEventListener("DOMContentLoaded", configurarSecoesOpcionais);

function atualizarSecoesOpcionaisPorConteudo() {

    const configuracoes = [
        {
            checkbox: '[data-section-target="optional-section-prerequisites"]',
            possuiConteudo: () =>
            Array.from(
               document.querySelectorAll("#prerequisites-list input")
            ).some((input) => input.value.trim() !== "")
        },

        {
            checkbox: '[data-section-target="optional-section-steps"]',
            possuiConteudo: () =>
            Array.from(
                document.querySelectorAll("#steps-list textarea")
            ).some((textarea) => textarea.value.trim() !== "")
        },

        {
            checkbox: '[data-section-target="optional-section-tip"]',
            possuiConteudo: () =>
                document.getElementById("article-tip")?.value.trim() !== ""
        },

        {
            checkbox: '[data-section-target="optional-section-faq"]',
            possuiConteudo: () =>
            Array.from(
                document.querySelectorAll(".admin-faq-editor-item")
            ).some((item) => {
            const pergunta =
            item.querySelector("input")?.value.trim() || "";

            const resposta =
            item.querySelector("textarea")?.value.trim() || "";

            return pergunta !== "" || resposta !== "";
            })
        },

        {
            checkbox: '[data-section-target="optional-section-next-steps"]',
            possuiConteudo: () =>
                document.getElementById("article-next-steps")?.value.trim() !== ""
        }
    ];

    configuracoes.forEach((item) => {

        const checkbox = document.querySelector(item.checkbox);

        if (!checkbox) {
            return;
        }

        checkbox.checked = item.possuiConteudo();

        if (checkbox.atualizarVisibilidade) {
            checkbox.atualizarVisibilidade();
        }

    });

}

/* ===================================================
   MODAL DE CONFIRMAÇÃO
=================================================== */

let adminConfirmCallback = null;

function inicializarModalConfirmacao() {
    if (document.getElementById("admin-confirm-modal")) {
        return;
    }

    document.body.insertAdjacentHTML(
        "beforeend",
        `
<div
    id="admin-confirm-modal"
    class="admin-modal-overlay"
    hidden
>
    <div
        class="admin-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-confirm-title"
    >
        <div class="admin-modal-content">

            <div class="admin-modal-icon">
                <span class="material-symbols-outlined">
                    warning
                </span>
            </div>

            <h3
                id="admin-confirm-title"
                class="admin-modal-title"
            >
                Confirmação
            </h3>

            <p
                id="admin-confirm-description"
                class="admin-modal-description"
            >
            </p>

        </div>

        <div class="admin-modal-actions">

            <button
                type="button"
                class="admin-modal-button cancel"
                id="admin-confirm-cancel"
            >
                Cancelar
            </button>

            <button
                type="button"
                class="admin-modal-button confirm"
                id="admin-confirm-ok"
            >
                Confirmar
            </button>

        </div>
    </div>
</div>
`
    );

    const modal = document.getElementById("admin-confirm-modal");

    document
        .getElementById("admin-confirm-cancel")
        .addEventListener("click", () => {
            modal.hidden = true;
            adminConfirmCallback = null;
        });

    document
        .getElementById("admin-confirm-ok")
        .addEventListener("click", () => {

            modal.hidden = true;

            const callback = adminConfirmCallback;

adminConfirmCallback = null;
modal.hidden = true;

if (typeof callback === "function") {
    callback();
}
        });

    modal.addEventListener("click", (event) => {

        if (event.target === modal) {
            modal.hidden = true;
            adminConfirmCallback = null;
        }

    });
}

function abrirModalConfirmacao({
    titulo,
    descricao,
    confirmarTexto = "Confirmar",
    danger = false,
    onConfirm
}) {

    inicializarModalConfirmacao();

    const modal = document.getElementById("admin-confirm-modal");

    document.getElementById("admin-confirm-title").textContent =
        titulo;

    document.getElementById("admin-confirm-description").textContent =
        descricao;

    const botao = document.getElementById("admin-confirm-ok");

    botao.textContent = confirmarTexto;

    botao.classList.toggle("danger", danger);

    adminConfirmCallback = onConfirm;

    modal.hidden = false;
}