# DevOS — Project Context

## What is DevOS?

DevOS is a **personal developer dashboard** built as a portfolio project demonstrating **Micro-Frontend (MFE) architecture** using **Webpack Module Federation**. It's a monorepo managed by **Turborepo** containing 4 React 18 + TypeScript apps.

## Architecture

```
dev-os/                    # Turborepo monorepo root
├── apps/
│   ├── host-app/          # Shell app — sidebar, topbar, loads remotes (port 3000)
│   ├── remote-github/     # GitHub Explorer — profile search + stats (port 3001)
│   ├── remote-projects/   # Project Showcase — portfolio cards (port 3002)
│   └── remote-notes/      # TIL Feed — learning notes (port 3003)
├── turbo.json             # Turborepo pipeline config
├── tsconfig.base.json     # Shared TypeScript config
└── HOW_IT_WORKS.md        # Educational MFE documentation
```

## Apps

| App | Port | Exposed Component | Description |
|-----|------|-------------------|-------------|
| `host-app` | 3000 | — (consumer) | Shell with collapsible sidebar + topbar, loads remotes via `React.lazy` |
| `remote-github` | 3001 | `GitHubExplorer` | GitHub profile search, KPI cards, language chart, repo list |
| `remote-projects` | 3002 | `ProjectShowcase` | 3 portfolio project cards with Framer Motion animations |
| `remote-notes` | 3003 | `TILFeed` | 6 "Today I Learned" entries with tag badges |

## Tech Stack

- **React 18** + **TypeScript** — all apps
- **Webpack 5** with **Module Federation** — runtime code sharing
- **Tailwind CSS** — utility-first styling, dark theme
- **Turborepo** — monorepo task runner
- **Recharts** — charts in GitHub Explorer
- **Framer Motion** — animations in Project Showcase

## Quick Start

```bash
npm install        # Install all workspace dependencies
turbo dev          # Start all 4 dev servers in parallel
```

Then open `http://localhost:3000`.

## Key Files

- **Webpack configs**: `apps/*/webpack.config.js` — Module Federation setup
- **Remote components**: `apps/remote-*/src/*.tsx` — the exposed components
- **Host shell**: `apps/host-app/src/App.tsx` — sidebar, routing, lazy loading
- **Type declarations**: `apps/host-app/src/remotes.d.ts` — TS types for remote imports

## Module Federation Names

These must stay consistent across configs:

| Remote | MF Name | Exposed Path |
|--------|---------|-------------|
| remote-github | `remoteGithub` | `./GitHubExplorer` |
| remote-projects | `remoteProjects` | `./ProjectShowcase` |
| remote-notes | `remoteNotes` | `./TILFeed` |

## Design System

- **Dark theme** by default (`class="dark"` on `<html>`)
- **Color palette**: surface-700 through surface-900 for backgrounds, accent (indigo `#6366f1`)
- **Font**: Inter (loaded from Google Fonts)
- **Cards**: `bg-surface-800 border border-surface-700 rounded-xl` pattern
