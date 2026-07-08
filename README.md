# 📖 Central de Ajuda WiFire

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-orange)
![HTML](https://img.shields.io/badge/HTML-5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black)
![JSON](https://img.shields.io/badge/Dados-JSON-5E5CFF)

---

## 📌 Sobre o projeto

A Central de Ajuda WiFire é um projeto desenvolvido para modernizar a experiência de consulta aos artigos de suporte da plataforma WiFire.

O objetivo é substituir uma base de conhecimento tradicional por uma interface moderna, intuitiva e preparada para futuras integrações com a infraestrutura oficial da empresa.

Atualmente o projeto utiliza HTML, CSS, JavaScript puro e um arquivo JSON para simular o carregamento dinâmico dos artigos, permitindo que toda a interface funcione como uma aplicação real.

---

# ✨ Funcionalidades implementadas

## Home

- Busca de artigos
- Categorias dinâmicas
- Artigos recentes
- Artigos populares
- Assuntos populares
- Footer com redes sociais oficiais
- Preparação para múltiplos idiomas

---

## Categorias

- Carregamento dinâmico
- Busca dentro da categoria
- Sidebar dinâmica
- Carregar mais artigos
- Tratamento para categorias inexistentes

---

## Artigos

- Conteúdo carregado via JSON
- FAQ
- Artigos relacionados
- Feedback (Curtir / Não curtir)
- Navegação entre artigos
- Botão de suporte preparado

---

## Busca

- Pesquisa em tempo real
- Pesquisa por categoria
- Estado sem resultados
- Sidebar dinâmica
- Carregar mais resultados

---

## Sistema

- Loading Screen
- Tratamento de erros
- Estrutura preparada para API
- Estrutura preparada para internacionalização
- Preparação para Chat Online
- Preparação para abertura de chamados

---

# 🛠 Tecnologias

- HTML5
- CSS3
- JavaScript ES6
- JSON

---

# 📂 Estrutura do projeto

```
Central de Ajuda
│
├── data/
│   └── artigos.json
│
├── imagens/
│
├── js/
│   └── main.js
│
├── pages/
│   ├── artigo.html
│   ├── busca.html
│   └── categoria.html
│
├── index.html
├── style.css
└── README.md
```

---

# ⚙ Funcionamento

A aplicação é totalmente dinâmica.

O arquivo `artigos.json` funciona atualmente como uma simulação da futura API.

Fluxo da aplicação:

```
Usuário

↓

Pesquisa

↓

main.js

↓

artigos.json

↓

Renderização da página
```

Toda a navegação da Central é construída utilizando esses dados.

---

# 📄 Estrutura dos artigos

Cada artigo possui informações como:

- ID
- Categoria
- Título
- Resumo
- Conteúdo
- FAQ
- Artigos relacionados
- Likes
- Dislikes
- Tempo de leitura
- Data de atualização

Essa estrutura foi desenvolvida pensando em facilitar uma futura integração com banco de dados ou API.

---

# 🚀 Próximas etapas

## Central Pública

- Revisão geral
- Limpeza do código
- Otimizações

## Painel Administrativo

Planejado para a próxima fase do projeto.

O painel permitirá:

- Criar artigos
- Editar artigos
- Excluir artigos
- Salvar rascunhos
- Publicar artigos
- Gerenciar categorias
- Dashboard
- Controle de usuários
- Integração com API

---

# 🔌 Integrações futuras

O projeto já foi estruturado para receber integração com:

- API da Central de Ajuda
- Chat Online (Oráculo)
- Sistema de Chamados
- Banco de Dados
- CMS Administrativo
- Internacionalização (PT-BR, EN e ES)

---

# 🎯 Objetivo

Este projeto foi desenvolvido como proposta de modernização da Central de Ajuda WiFire.

A ideia é oferecer uma experiência mais intuitiva para clientes, reduzir o tempo de busca por informações e facilitar a manutenção da base de conhecimento através de um painel administrativo próprio.

---

# 👨‍💻 Desenvolvedor

**Matheus Oliveira**

Assistente Comercial - WiFire

Projeto desenvolvido para estudo, apresentação interna e evolução da Central de Ajuda da WiFire.

---

## 📌 Status do projeto

🟢 Central Pública praticamente concluída.

🔵 Próxima etapa: desenvolvimento do Painel Administrativo (CMS).