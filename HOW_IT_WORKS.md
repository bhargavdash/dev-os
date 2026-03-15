# 🧠 How DevOS Works — A Micro-Frontend Deep Dive

> This document explains how DevOS is stitched together using Webpack Module Federation.
> It assumes you understand React but have never used Module Federation before.

---

## Table of Contents

1. [What is Module Federation?](#1-what-is-module-federation)
2. [The `exposes` Config (Remote Side)](#2-the-exposes-config-remote-side)
3. [The `remotes` Config (Host Side)](#3-the-remotes-config-host-side)
4. [What is `remoteEntry.js`?](#4-what-is-remoteentryjs)
5. [How React.lazy + Suspense Connects](#5-how-reactlazy--suspense-connects)
6. [What Turborepo Does](#6-what-turborepo-does)
7. [Architecture Diagram](#7-architecture-diagram)
8. [The Runtime Flow — Step by Step](#8-the-runtime-flow--step-by-step)
9. [Common Errors and What They Mean](#9-common-errors-and-what-they-mean)

---

## 1. What is Module Federation?

Module Federation is a **Webpack 5 feature** that lets multiple JavaScript applications share code with each other **at runtime** — not at build time.

### The Problem It Solves

Imagine you have a large app split into 4 teams. Without Module Federation:

- **Option A**: One giant monolith — everyone steps on each other's code, deployments are scary
- **Option B**: npm packages — every change requires `npm publish`, version bump, reinstall, and rebuild by every consumer
- **Option C**: iframes — isolated but terrible UX, no shared state, double-loaded frameworks

Module Federation gives you **Option D**: each team builds and deploys their own app independently, but they share live React components at runtime. No npm publish cycle. No iframes. The host app loads a remote component as if it were a local import.

### Key Concepts

| Term | What It Means |
|------|--------------|
| **Host** | The app that *consumes* remote modules (our `host-app`) |
| **Remote** | An app that *exposes* modules for others to use (our `remote-github`, `remote-projects`, `remote-notes`) |
| **Shared** | Dependencies that should only be loaded once (React, ReactDOM) |
| **Container** | A runtime manifest (the `remoteEntry.js` file) that tells the host what's available |

---

## 2. The `exposes` Config (Remote Side)

In each remote's `webpack.config.js`, we have:

```js
new ModuleFederationPlugin({
  name: "remoteGithub",              // Unique name for this remote
  filename: "remoteEntry.js",        // The manifest file generated
  exposes: {
    "./GitHubExplorer": "./src/GitHubExplorer",  // What we make available
  },
  shared: {
    react: { singleton: true, requiredVersion: "^18.2.0" },
    "react-dom": { singleton: true, requiredVersion: "^18.2.0" },
  },
})
```

### What Each Field Does

- **`name`**: A globally unique identifier. The host uses this name to reference the remote.
- **`filename`**: The file Webpack generates that acts as a "menu" of available modules. Always `remoteEntry.js` by convention.
- **`exposes`**: A mapping of **public module paths** → **internal file paths**.
  - `"./GitHubExplorer"` is the public name (what the host imports)
  - `"./src/GitHubExplorer"` is the actual file in this project
- **`shared`**: Lists dependencies that should be shared with other federated apps.
  - `singleton: true` means "only load one copy of React, even if host and remotes all have it"
  - Without this, you'd get multiple React instances → hooks would break

---

## 3. The `remotes` Config (Host Side)

In `host-app/webpack.config.js`:

```js
new ModuleFederationPlugin({
  name: "hostApp",
  remotes: {
    remoteGithub: "remoteGithub@http://localhost:3001/remoteEntry.js",
    remoteProjects: "remoteProjects@http://localhost:3002/remoteEntry.js",
    remoteNotes: "remoteNotes@http://localhost:3003/remoteEntry.js",
  },
  shared: {
    react: { singleton: true, requiredVersion: "^18.2.0", eager: true },
    "react-dom": { singleton: true, requiredVersion: "^18.2.0", eager: true },
  },
})
```

### The Remote URL Format

```
remoteGithub@http://localhost:3001/remoteEntry.js
^^^^^^^^      ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  name             URL of the remote's manifest
```

This tells Webpack: "When code tries to import from `remoteGithub`, fetch the manifest from this URL to find the actual bundle chunks."

### `eager: true` in the Host

The host sets `eager: true` for React. This means React is included in the host's initial bundle immediately. Remotes set `eager: false` (the default), so they consume React from the host's already-loaded copy instead of loading their own.

---

## 4. What is `remoteEntry.js`?

When Webpack builds a remote app, it generates a file called `remoteEntry.js`. This is **not** the actual component code — it's a lightweight manifest that:

1. Registers the remote's name in a global scope (`window.remoteGithub`)
2. Knows which chunk files contain the actual exposed modules
3. Provides a `get(moduleName)` function that dynamically loads the right chunk

### When the Browser Loads It

```
1. Browser loads host-app's index.html
2. Host's JS runs and sees it needs "remoteGithub/GitHubExplorer"
3. Host injects a <script> tag for http://localhost:3001/remoteEntry.js
4. remoteEntry.js executes, registering window.remoteGithub
5. Host calls remoteGithub.get("./GitHubExplorer")
6. remoteEntry.js returns a promise that loads the actual chunk
7. The chunk contains the GitHubExplorer React component
8. React renders it in the host's DOM
```

The key insight: **`remoteEntry.js` is the handshake**. It's how two independently-built apps discover each other at runtime.

---

## 5. How React.lazy + Suspense Connects

In the host's `App.tsx`:

```tsx
const GitHubExplorer = React.lazy(() => import("remoteGithub/GitHubExplorer"));

// In render:
<Suspense fallback={<Skeleton />}>
  <GitHubExplorer />
</Suspense>
```

### The Loading Lifecycle

1. **`import("remoteGithub/GitHubExplorer")`** — This is a dynamic import. Webpack intercepts it and knows (from the `remotes` config) that it needs to fetch from `remoteEntry.js` first.

2. **`React.lazy()`** — Wraps the dynamic import in a special lazy component. React knows this component isn't loaded yet.

3. **`<Suspense fallback={...}>`** — When React encounters a lazy component that hasn't loaded:
   - It renders the fallback (our skeleton) immediately
   - It waits for the promise to resolve
   - Once the remote module is loaded, it swaps in the real component

4. **Error Boundary** — If the remote is down (dev server not running), the dynamic import rejects. Our `RemoteErrorBoundary` catches this and shows a friendly error with a retry button.

```
User clicks "GitHub Explorer"
        ↓
React.lazy triggers dynamic import
        ↓
Skeleton fallback rendered immediately
        ↓
Webpack fetches remoteEntry.js (if not cached)
        ↓
remoteEntry.js loads the component chunk
        ↓
Suspense swaps skeleton → real GitHubExplorer
```

---

## 6. What Turborepo Does

Turborepo is a **build system for monorepos**. It doesn't do Module Federation — it manages running multiple apps efficiently.

### Why We Use It

Without Turborepo, you'd need 4 terminal tabs:
```
cd apps/host-app && npm run dev
cd apps/remote-github && npm run dev
cd apps/remote-projects && npm run dev
cd apps/remote-notes && npm run dev
```

With Turborepo, one command:
```
turbo dev
```

### What It Actually Does

1. **Reads `turbo.json`** — Our config says `dev` is a persistent task (long-running dev server)
2. **Finds all workspaces** — From root `package.json`'s `workspaces: ["apps/*"]`
3. **Runs `dev` in parallel** — Starts all 4 webpack dev servers simultaneously
4. **Streams output** — Shows combined logs from all apps in one terminal
5. **Caching** (for builds) — If code hasn't changed, skip rebuilding. Not used for `dev` but powerful for `build`.

### The Config

```jsonc
// turbo.json
{
  "tasks": {
    "dev": {
      "cache": false,     // Don't cache dev server runs
      "persistent": true  // This task runs forever (dev servers)
    },
    "build": {
      "outputs": ["dist/**"]  // Cache build artifacts
    }
  }
}
```

---

## 7. Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                    BROWSER (localhost:3000)               │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │                    HOST APP                         │  │
│  │                                                     │  │
│  │  ┌──────────┐  ┌────────────────────────────────┐  │  │
│  │  │ Sidebar  │  │         Main Content           │  │  │
│  │  │          │  │                                 │  │  │
│  │  │ Dashboard│  │  ┌───────────────────────────┐  │  │  │
│  │  │ GitHub   │──│──│  Remote Component          │  │  │  │
│  │  │ Projects │  │  │  (loaded via MF at runtime)│  │  │  │
│  │  │ Notes    │  │  └───────────────────────────┘  │  │  │
│  │  │          │  │                                 │  │  │
│  │  └──────────┘  └────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────┘  │
│                           │                              │
│            ┌──────────────┼──────────────┐               │
│            │              │              │               │
│            ▼              ▼              ▼               │
│     ┌─────────────┐ ┌──────────┐ ┌────────────┐         │
│     │remoteEntry.js│ │remoteEntry│ │remoteEntry │         │
│     │  :3001      │ │  :3002   │ │  :3003     │         │
│     └──────┬──────┘ └────┬─────┘ └─────┬──────┘         │
│            │              │              │               │
└────────────│──────────────│──────────────│───────────────┘
             │              │              │
    ┌────────▼──────┐ ┌────▼──────┐ ┌────▼──────────┐
    │ remote-github │ │  remote-  │ │ remote-notes  │
    │               │ │  projects │ │               │
    │ GitHubExplorer│ │ Project-  │ │  TILFeed      │
    │               │ │ Showcase  │ │               │
    │ Port: 3001    │ │ Port: 3002│ │ Port: 3003    │
    └───────────────┘ └───────────┘ └───────────────┘
         │                 │              │
         │    Independently built & deployed    │
         └─────────────────┴──────────────┘
```

### Data Flow

```
1. Browser → GET localhost:3000 → Host's index.html + main bundle
2. User clicks "GitHub Explorer"
3. Host → React.lazy → import("remoteGithub/GitHubExplorer")
4. Webpack → GET localhost:3001/remoteEntry.js
5. remoteEntry.js → GET localhost:3001/chunk-GitHubExplorer.js
6. Component mounts in Host's DOM tree
7. GitHubExplorer → GET api.github.com/users/gaearon
8. Component renders with fetched data
```

---

## 8. The Runtime Flow — Step by Step

Here's exactly what happens when you open `localhost:3000`:

### Initial Load
1. Browser fetches `index.html` from the host dev server
2. HTML includes a `<script>` tag for the host's main bundle
3. The bundle includes React (eager-loaded) and the App component
4. App renders the sidebar and topbar — the dashboard view loads (no remotes needed)

### Clicking a Nav Item (e.g., "GitHub Explorer")
1. `setActiveView("github")` triggers re-render
2. React encounters `<GitHubExplorer />` — a lazy component
3. Suspense kicks in, renders the skeleton fallback
4. Webpack runtime creates a `<script>` tag for `http://localhost:3001/remoteEntry.js`
5. Once loaded, `remoteEntry.js` calls `__webpack_init_sharing__` to negotiate shared modules
6. The remote checks: "Is React already loaded?" → Yes, the host loaded it → Remote uses host's React
7. Webpack calls `remoteGithub.get("./GitHubExplorer")` to get the component factory
8. The factory loads the actual component chunk
9. `React.lazy` resolves, Suspense swaps skeleton → real GitHubExplorer
10. GitHubExplorer mounts and fetches from GitHub API

### Subsequent Navigation
- `remoteEntry.js` files are cached — switching back to GitHub Explorer is instant
- Each remote's component chunks are also cached by the browser

---

## 9. Common Errors and What They Mean

### ❌ `ScriptExternalLoadError: Loading script failed`
```
Uncaught ScriptExternalLoadError: Loading script failed.
(missing: http://localhost:3001/remoteEntry.js)
```
**Cause**: The remote dev server is not running on that port.
**Fix**: Make sure all remote apps are running. Use `turbo dev` to start everything.

---

### ❌ `Shared module is not available for eager consumption`
```
Uncaught Error: Shared module is not available for eager consumption
```
**Cause**: You're trying to use a shared module (like React) synchronously, but it hasn't been loaded yet.
**Fix**: In the host, set `eager: true` for shared modules. In remotes, keep `eager: false` and use the bootstrap pattern (dynamic `import("./bootstrap")` in the entry point).

---

### ❌ `Invalid hook call. Hooks can only be called inside a function component`
```
Error: Invalid hook call.
```
**Cause**: Multiple copies of React are loaded. This happens when the `shared` config is wrong.
**Fix**: Ensure `singleton: true` is set for both `react` and `react-dom` in every app's Module Federation config. Check with `React.version` in both host and remote console logs — they should match.

---

### ❌ CORS Error
```
Access to script at 'http://localhost:3001/remoteEntry.js' from origin
'http://localhost:3000' has been blocked by CORS policy
```
**Cause**: The remote's dev server doesn't allow cross-origin requests.
**Fix**: Add CORS headers in the remote's `webpack.config.js`:
```js
devServer: {
  headers: { "Access-Control-Allow-Origin": "*" }
}
```

---

### ❌ `Module not found: Can't resolve 'remoteXyz/Component'`
```
Module not found: Error: Can't resolve 'remoteGithub/GitHubExplorer'
```
**Cause (at build time)**: TypeScript doesn't know about remote modules.
**Fix**: Create a `remotes.d.ts` file with type declarations:
```ts
declare module "remoteGithub/GitHubExplorer" {
  const Component: React.ComponentType;
  export default Component;
}
```

**Cause (at runtime)**: The `remotes` key in the host's webpack config doesn't match the remote's `name`.
**Fix**: The left side of `remoteGithub@http://...` must exactly match the remote's `name: "remoteGithub"`.

---

### ❌ `Container initialization failed`
```
Error: Container initialization failed as it has already been initialized
```
**Cause**: The same remote module is being initialized twice, usually due to hot module replacement conflicts.
**Fix**: This usually resolves itself on a hard refresh. If persistent, check that you don't have duplicate `<script>` tags for the same `remoteEntry.js`.

---

## Resources

- [Webpack Module Federation Official Docs](https://webpack.js.org/concepts/module-federation/)
- [Module Federation Examples](https://github.com/module-federation/module-federation-examples)
- [Turborepo Documentation](https://turbo.build/repo/docs)
- [React.lazy Documentation](https://react.dev/reference/react/lazy)

---

*This document was generated as part of DevOS — a portfolio project demonstrating Micro-Frontend architecture.*
