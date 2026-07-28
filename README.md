# 📖 Central de Ajuda Wifire

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-orange)
![HTML](https://img.shields.io/badge/HTML-5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black)
![JSON](https://img.shields.io/badge/Dados-JSON-5E5CFF)

---

# 📌 Sobre o projeto

A Central de Ajuda Wifire é um projeto desenvolvido com o objetivo de modernizar a experiência de suporte da plataforma Wifire.

Além da nova Central Pública, o projeto também contempla um Painel Administrativo (CMS) responsável pelo gerenciamento completo da base de conhecimento.

O projeto foi desenvolvido utilizando HTML, CSS e JavaScript puro, simulando toda a experiência de uso antes da implementação da camada de backend.

Atualmente o sistema utiliza arquivos JSON e LocalStorage apenas para simular persistência de dados e permitir a validação dos fluxos de navegação.

---

> [!IMPORTANT]
> Este projeto representa o front-end funcional da nova Central de Ajuda Wifire.
>
> A experiência de uso (UX), os fluxos de navegação e a interface já estão definidos.
>
> A implementação da camada de backend (API, banco de dados, autenticação e integrações) deverá utilizar este projeto como base.

---

# 🏗 Estrutura do projeto

O projeto é dividido em dois módulos principais.

## 🌐 Central Pública

- Home
- Busca
- Categorias
- Artigos
- Página de erro
- Navegação completa entre conteúdos

---

## 🛠 Painel Administrativo (CMS)

- Login
- Dashboard
- Gestão de Artigos
- Editor de Artigos
- Gestão de Categorias
- Gestão de Usuários
- Configurações Gerais

---

# ✨ Funcionalidades implementadas

## 🌐 Central Pública

### Home

- Busca inteligente
- Categorias dinâmicas
- Artigos recentes
- Artigos populares
- Assuntos populares
- Footer institucional
- Preparação para múltiplos idiomas

---

### Busca

- Pesquisa em tempo real
- Pesquisa por categoria
- Carregamento dinâmico
- Estado sem resultados
- Sidebar dinâmica
- Carregar mais resultados

---

### Categorias

- Carregamento dinâmico
- Busca interna
- Sidebar dinâmica
- Carregar mais artigos
- Tratamento para categorias inexistentes

---

### Artigos

- Conteúdo carregado dinamicamente
- FAQ
- Artigos relacionados
- Feedback do usuário
- Navegação entre artigos
- Tempo de leitura
- Botão de suporte preparado

---

# 🛠 Painel Administrativo

## Login

- Interface preparada
- Estrutura pronta para autenticação
- Preparado para integração com login corporativo

---

## Dashboard

- Cards de resumo
- Estatísticas gerais
- Últimos artigos
- Navegação rápida

---

## Gestão de Artigos

- Listagem dinâmica
- Pesquisa
- Ordenação
- Filtros
- Scroll infinito
- Seleção múltipla
- Ações em massa
- Exclusão
- Publicação
- Rascunhos
- Suspensão

---

## Editor de Artigos

- Editor Rich Text (Quill)
- Título
- Resumo
- Categoria
- Status
- Idioma
- Tempo de leitura
- Conteúdo HTML
- FAQ
- Dicas
- Próximos passos
- Validações
- Detecção de alterações não salvas

---

## Gestão de Categorias

- Cadastro
- Edição
- Exclusão
- Busca
- Contagem de artigos
- Proteção para categorias em uso

---

## Gestão de Usuários

- Cadastro
- Edição
- Exclusão
- Estrutura preparada para autenticação e permissões

---

## Configurações

- Geral
- Aparência
- Conteúdo da Home
- SEO
- Segurança
- Pré-visualizações
- Tema

---

# 🎨 Recursos de interface

- Loading Screen
- Skeleton Loading
- Toasts
- Modais personalizados
- Infinite Scroll
- Sidebar responsiva
- Responsividade completa
- Mensagens de validação
- Empty States
- Aviso de alterações não salvas

---

# 💻 Tecnologias

- HTML5
- CSS3
- JavaScript ES6
- Quill.js
- JSON (simulação de API)
- LocalStorage (simulação de persistência)

---

# 📂 Estrutura do projeto

```text
Central de Ajuda
│
├── admin/
│   ├── dashboard
│   ├── artigos
│   ├── categorias
│   ├── usuários
│   ├── configurações
│   └── login
│
├── data/
│   └── artigos.json
│
├── js/
├── css/
├── pages/
│
└── index.html
```

---

# ⚙ Funcionamento atual

Durante o desenvolvimento, o projeto utiliza um fluxo totalmente simulado.

```text
Painel Administrativo

↓

JSON + LocalStorage

↓

Renderização da aplicação

↓

Central Pública
```

Essa abordagem permitiu validar toda a experiência da aplicação antes da implementação do backend.

---

# 📄 Estrutura dos dados

Os artigos atualmente possuem informações como:

- ID
- Categoria
- Título
- Resumo
- Conteúdo HTML
- FAQ
- Artigos relacionados
- Tempo de leitura
- Status
- Visibilidade
- Idioma
- Autor
- Datas de criação e atualização

A estrutura foi planejada para futura integração com API e banco de dados.

---

# 🔌 Integrações necessárias

A experiência de uso já está definida.

A próxima etapa consiste em substituir os dados simulados pelas integrações oficiais da plataforma.

## Autenticação

- Login
- Logout
- Sessão
- Controle de permissões
- Login corporativo
- MFA

---

## Artigos

Substituir o carregamento via JSON por API.

Operações esperadas:

- GET
- POST
- PUT
- DELETE

---

## Categorias

CRUD completo via API.

---

## Usuários

Integração com autenticação e permissões.

---

## Configurações

Persistência em banco de dados.

Aplicação das configurações na Central Pública.

---

## Dashboard

Substituição dos indicadores simulados por métricas reais.

---

## Central Pública

Toda alteração realizada no Painel Administrativo deverá ser refletida automaticamente na Central Pública.

Exemplos:

- novos artigos;
- edição de artigos;
- exclusão;
- categorias;
- configurações da Home;
- SEO.

---

## Migração de conteúdo

Está prevista a migração dos artigos atualmente existentes no Movidesk para a nova Central de Ajuda, utilizando os recursos de exportação e integração disponibilizados pela plataforma.

---

# 🔄 Fluxo esperado da aplicação

```text
Painel Administrativo

↓

API

↓

Banco de Dados

↓

Central Pública
```

---

# 📊 Status do projeto

| Módulo | Status |
|----------|--------|
| Central Pública | ✅ Concluído |
| Dashboard | ✅ Concluído |
| Gestão de Artigos | ✅ Concluído |
| Editor | ✅ Concluído |
| Categorias | ✅ Concluído |
| Usuários | ✅ Concluído |
| Configurações | 🟡 Estrutura pronta |
| Integração Backend | 🔴 Pendente |

---

# 🚀 Próximos passos

- Implementação da API
- Integração com banco de dados
- Sistema de autenticação
- Controle de permissões
- Integração entre CMS e Central Pública
- Migração da base do Movidesk
- Publicação em ambiente de produção

---

# 🎯 Objetivo

Este projeto foi desenvolvido como proposta de modernização da Central de Ajuda Wifire.

Além da melhoria na experiência dos clientes, o projeto busca oferecer uma plataforma própria para gerenciamento da base de conhecimento, reduzindo dependências externas e facilitando futuras evoluções do sistema.

---

# 👨‍💻 Desenvolvimento

Projeto desenvolvido por **Matheus Oliveira** como proposta interna para evolução da Central de Ajuda da Wifire.

A implementação da camada de backend (API, banco de dados, autenticação e integrações) ficará sob responsabilidade da equipe de desenvolvimento, utilizando este projeto como base para continuidade da aplicação.