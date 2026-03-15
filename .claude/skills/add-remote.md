# Skill: Add a New Remote App

Step-by-step guide to scaffold a new remote micro-frontend and wire it to the host.

## Prerequisites

- The monorepo is set up with Turborepo
- You know: the feature name, port number, and component to expose

## Steps

### 1. Create the app directory

```bash
mkdir -p apps/remote-{feature}/src
mkdir -p apps/remote-{feature}/public
```

### 2. Create `package.json`

Copy from an existing remote and update:
- `"name": "remote-{feature}"`
- Add any feature-specific dependencies

### 3. Create config files

Copy these from an existing remote (they're nearly identical):
- `tsconfig.json` (extends `../../tsconfig.base.json`)
- `tailwind.config.js` (same design tokens)
- `postcss.config.js` (identical across all apps)

### 4. Create `webpack.config.js`

Key differences from other remotes:
```js
new ModuleFederationPlugin({
  name: "remote{Feature}",                    // Unique MF name
  filename: "remoteEntry.js",
  exposes: {
    "./{ComponentName}": "./src/{ComponentName}",
  },
  shared: {
    react: { singleton: true, requiredVersion: "^18.2.0", eager: false },
    "react-dom": { singleton: true, requiredVersion: "^18.2.0", eager: false },
  },
})
```

Update:
- `output.publicPath` → `"http://localhost:{PORT}/"`
- `devServer.port` → the new port number

### 5. Create the exposed component

```tsx
// apps/remote-{feature}/src/{ComponentName}.tsx
import React from "react";
import "./index.css";

const {ComponentName}: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-white mb-4">Title</h2>
      {/* Component content */}
    </div>
  );
};

export default {ComponentName};
```

### 6. Create bootstrap files

```
src/index.ts      → React root render (for standalone dev)
src/index.css     → Tailwind directives
public/index.html → HTML template with dark class + Inter font
```

### 7. Wire to host

In `apps/host-app/webpack.config.js`, add to `remotes`:
```js
remote{Feature}: "remote{Feature}@http://localhost:{PORT}/remoteEntry.js",
```

In `apps/host-app/src/remotes.d.ts`, add:
```ts
declare module "remote{Feature}/{ComponentName}" {
  const Component: React.ComponentType;
  export default Component;
}
```

### 8. Add to host navigation

In `apps/host-app/src/App.tsx`:

1. Add lazy import:
   ```tsx
   const {ComponentName} = lazy(() => import("remote{Feature}/{ComponentName}"));
   ```

2. Add to `navItems` array:
   ```tsx
   { id: "{feature}", label: "{Feature Name}", icon: "🔧", description: "..." },
   ```

3. Add case in `renderContent()`:
   ```tsx
   case "{feature}":
     return (
       <RemoteErrorBoundary name="{Feature Name}">
         <Suspense fallback={<GenericSkeleton />}>
           <{ComponentName} />
         </Suspense>
       </RemoteErrorBoundary>
     );
   ```

4. Add `"{feature}"` to the `NavItem` type union.

### 9. Install and test

```bash
npm install       # Install new workspace
turbo dev         # Start all apps
```

Verify:
- `http://localhost:{PORT}` loads standalone
- `http://localhost:{PORT}/remoteEntry.js` is accessible
- Host sidebar shows new nav item and loads the remote
