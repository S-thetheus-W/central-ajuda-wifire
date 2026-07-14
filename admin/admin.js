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

                    <td>Equipe WiFire</td>
                </tr>
            `;
        })
        .join("");
}

carregarDadosDashboard();