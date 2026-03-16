<div align="center">

# DevOS

**A Micro-Frontend architecture showcase — four independent React apps, one seamless dashboard, zero build-time coupling.**

[![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Webpack](https://img.shields.io/badge/Webpack_5-Module_Federation-8DD6F9?logo=webpack&logoColor=black)](https://webpack.js.org/concepts/module-federation/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Turborepo](https://img.shields.io/badge/Turborepo-Monorepo-EF4444?logo=turborepo&logoColor=white)](https://turbo.build)

</div>

---

## Architecture

DevOS is a **Turborepo monorepo** containing four React 18 + TypeScript apps wired together at runtime through **Webpack 5 Module Federation**. The host shell loads three independent remote apps — each built, served, and deployable on its own.

```
┌──────────────────────────────────────────────────────────────┐
│                      host-app (:3000)                        │
│            Shell  ·  Sidebar  ·  Topbar  ·  Router           │
│                                                              │
│  React.lazy(() => import("remoteGithub/GitHubExplorer"))     │
│  React.lazy(() => import("remoteProjects/ProjectShowcase"))  │
│  React.lazy(() => import("remoteNotes/TILFeed"))             │
│                                                              │
│   ┌────────────────┐ ┌─────────────────┐ ┌───────────────┐  │
│   │ remoteGithub   │ │ remoteProjects  │ │ remoteNotes   │  │
│   │    :3001       │ │     :3002       │ │    :3003      │  │
│   │                │ │                 │ │               │  │
│   │ GitHubExplorer │ │ ProjectShowcase │ │   TILFeed     │  │
│   └───────┬────────┘ └───────┬─────────┘ └───────┬───────┘  │
│           │                  │                    │          │
│           └──────────────────┼────────────────────┘          │
│                     remoteEntry.js                            │
│               (fetched at runtime via HTTP)                   │
└──────────────────────────────────────────────────────────────┘
```

Each remote exposes a single React component through its `remoteEntry.js` manifest. The host never imports remote code at build time — it resolves modules over the network at runtime.

## Apps

| App | Port | Component | Description |
|-----|------|-----------|-------------|
| **host-app** | 3000 | — (shell) | Collapsible sidebar, topbar with status indicators, lazy-loads remotes with custom skeleton loaders and error boundaries |
| **remote-github** | 3001 | `GitHubExplorer` | Search any GitHub username — renders profile card, KPI stats (stars, repos, forks), language breakdown chart, and top repositories |
| **remote-projects** | 3002 | `ProjectShowcase` | Portfolio project cards with staggered Framer Motion entrance animations and hover effects |
| **remote-notes** | 3003 | `TILFeed` | "Today I Learned" feed with date formatting, tag badges, and a highlighted latest entry |

## Why Micro-Frontends?

- **Independent deployment** — Each remote ships on its own schedule. Updating the GitHub Explorer doesn't require rebuilding or redeploying the shell or any other remote.

- **Team scalability** — In a real org, separate teams own separate domains. MFE architecture eliminates cross-team merge conflicts and lets each team choose their own release cadence.

- **Technology flexibility** — Remotes share React as a singleton, but nothing stops one from adopting a different charting library, state manager, or even framework version — the integration boundary is a single exported component.

## Getting Started

### Prerequisites

- **Node.js** >= 18
- **npm** >= 10

### Install & Run

```bash
git clone https://github.com/bhargavdash/dev-os.git
cd dev-os
npm install
npm run dev
```

This starts all four dev servers in parallel via Turborepo. Open **http://localhost:3000** to see the dashboard.

> Individual apps can also be started standalone:
> ```bash
> cd apps/remote-github && npm run dev   # just the GitHub Explorer on :3001
> ```

## Key Technical Decisions

### Why Webpack Module Federation over alternatives?

| Approach | Trade-off |
|----------|-----------|
| **iframes** | Full isolation but no shared dependencies, poor UX (nested scroll, no shared routing) |
| **single-spa** | Requires a custom bootstrap protocol and framework-specific adapters |
| **Module Federation** | Native Webpack 5 plugin — zero framework lock-in, runtime code sharing, no build-time coupling between apps |

Module Federation was chosen because it's the closest thing to "native" micro-frontends in the Webpack ecosystem. There's no orchestration layer to maintain — just standard Webpack config.

### How `remoteEntry.js` works

Each remote's Webpack build emits a `remoteEntry.js` file — a lightweight manifest that describes what modules the remote exposes and how to load them. At runtime:

1. The host's Webpack config declares `remotes` pointing to each `remoteEntry.js` URL
2. When a `React.lazy(() => import("remoteGithub/GitHubExplorer"))` call executes, Webpack fetches the remote's manifest
3. The manifest resolves the requested module, downloads the chunk, and returns the component
4. The host renders it like any local component — inside `<Suspense>` with a fallback

No rebuild of the host is needed when a remote changes. Deploy a new `remoteEntry.js` and the host picks it up on next page load.

### Shared dependency strategy

```js
// host-app — loads React eagerly (first)
shared: {
  react:       { singleton: true, requiredVersion: "^18.2.0", eager: true },
  "react-dom": { singleton: true, requiredVersion: "^18.2.0", eager: true },
}

// remotes — defer to the host's copy
shared: {
  react:       { singleton: true, requiredVersion: "^18.2.0", eager: false },
  "react-dom": { singleton: true, requiredVersion: "^18.2.0", eager: false },
}
```

- **`singleton: true`** — Prevents multiple React instances (which would break hooks and context)
- **`eager: true` on the host** — React is bundled into the host's initial chunk so it's available before any remote code loads
- **`eager: false` on remotes** — Remotes don't bundle their own React; they consume the host's singleton at runtime

### The bootstrap pattern

Module Federation's shared modules require an async boundary before any React code runs. Every app uses the same entry pattern:

```
index.tsx  →  import("./bootstrap")  →  bootstrap.tsx (renders <App />)
```

The dynamic `import()` in `index.tsx` gives Webpack a chance to negotiate shared modules before `bootstrap.tsx` executes. Without this, you'd hit the "Shared module is not available for eager consumption" error.

## Project Structure

```
dev-os/
├── apps/
│   ├── host-app/                # Shell application
│   │   ├── src/
│   │   │   ├── App.tsx          # Sidebar, topbar, lazy loading, error boundaries
│   │   │   ├── bootstrap.tsx    # Async entry point
│   │   │   ├── index.tsx        # Dynamic import → bootstrap
│   │   │   └── remotes.d.ts    # TypeScript declarations for remote modules
│   │   ├── webpack.config.js    # MF consumer config (remotes map)
│   │   └── tailwind.config.js   # Custom surface/accent color tokens
│   │
│   ├── remote-github/           # GitHub Explorer remote
│   │   ├── src/
│   │   │   └── GitHubExplorer.tsx
│   │   └── webpack.config.js    # MF provider: exposes ./GitHubExplorer
│   │
│   ├── remote-projects/         # Project Showcase remote
│   │   ├── src/
│   │   │   └── ProjectShowcase.tsx
│   │   └── webpack.config.js    # MF provider: exposes ./ProjectShowcase
│   │
│   └── remote-notes/            # TIL Feed remote
│       ├── src/
│       │   └── TILFeed.tsx
│       └── webpack.config.js    # MF provider: exposes ./TILFeed
│
├── turbo.json                   # Turborepo pipeline (dev, build, lint)
├── tsconfig.base.json           # Shared TS config (strict mode)
└── package.json                 # Workspaces root
```

## Screenshots

![Dashboard (Dark)](docs/screenshots/dashboard_dark.png)
![Dashboard (Light)](docs/screenshots/dashboard_light.png)
![GitHub Explorer](docs/screenshots/github.png)
![Project Showcase](docs/screenshots/projects.png)
![TIL Feed](docs/screenshots/notes.png)

## Tech Stack

| Technology | Role |
|-----------|------|
| **React 18** | UI framework across all apps |
| **TypeScript 5** | Type safety, strict mode enabled |
| **Webpack 5 Module Federation** | Runtime micro-frontend integration |
| **Tailwind CSS 3** | Utility-first styling with custom dark theme tokens |
| **Turborepo** | Monorepo task orchestration and caching |
| **Framer Motion** | Staggered entrance animations in Project Showcase |
| **Lucide React** | Icon system shared across all apps |
