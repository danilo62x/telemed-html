# Telemedicina / HTML

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Plataforma de teleconsulta em HTML + Tailwind: site público (agendar teleconsulta, especialidades, médicos online) e área do médico com dashboard, agenda, sala de teleconsulta (vídeo + chat + notas + prescrição), fila de espera, pacientes e receitas digitais. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Sala de teleconsulta (vídeo, chat, notas, prescrição)
- Fila de espera com tempo e chamar próximo
- Agenda e pacientes com histórico
- Receitas digitais + dashboard
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Médicos: Especialidades e online
- Teleconsulta: Vídeo, chat e prescrição
- Fila: Espera e chamar próximo
- Dashboard: Consultas e faturamento

## Stack

- HTML5
- JavaScript
- Tailwind CSS v4
- ApexCharts

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `medico@telemed.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.
Gera as páginas e assets otimizados em `dist/`. Os arquivos HTML também funcionam servidos direto por qualquer servidor estático.

## Estrutura do projeto

```
16 HTML pages at the root
assets/
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/telemed-react
- Vue 3: https://github.com/danilo62x/telemed-vue3
- Angular 19: https://github.com/danilo62x/telemed-angular
- Laravel 11: https://github.com/danilo62x/telemed-laravel

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
