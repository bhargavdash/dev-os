# Micro-Frontend Rules

## Adding a New Remote

1. **Port assignment**: Remotes use sequential ports starting from 3001.
   - Current: 3001 (github), 3002 (projects), 3003 (notes)
   - Next available: 3004

2. **Naming convention**:
   - Directory: `apps/remote-{feature}` (lowercase, kebab-case)
   - MF name: `remote{Feature}` (camelCase, e.g., `remoteAnalytics`)
   - Exposed component: `PascalCase` (e.g., `./AnalyticsDashboard`)

3. **Shared dependencies**: Every remote MUST configure these shared modules:
   ```js
   shared: {
     react: { singleton: true, requiredVersion: "^18.2.0", eager: false },
     "react-dom": { singleton: true, requiredVersion: "^18.2.0", eager: false },
   }
   ```
   - `eager: false` in remotes (host loads React eagerly)
   - `singleton: true` prevents duplicate React instances

4. **CORS headers**: Every remote's devServer MUST include:
   ```js
   headers: { "Access-Control-Allow-Origin": "*" }
   ```

5. **Public path**: Must match the remote's URL:
   ```js
   output: { publicPath: "http://localhost:{PORT}/" }
   ```

## Wiring a Remote to the Host

1. Add the remote to `host-app/webpack.config.js`:
   ```js
   remotes: {
     remoteName: "remoteName@http://localhost:{PORT}/remoteEntry.js",
   }
   ```

2. Add TypeScript declaration in `host-app/src/remotes.d.ts`:
   ```ts
   declare module "remoteName/ComponentName" {
     const Component: React.ComponentType;
     export default Component;
   }
   ```

3. Lazy-load in `host-app/src/App.tsx`:
   ```tsx
   const NewComponent = React.lazy(() => import("remoteName/ComponentName"));
   ```

4. Add a nav item in the `navItems` array and a case in `renderContent()`.

## Version Consistency

- All apps MUST use the same React version (`^18.2.0`)
- All apps MUST use the same Webpack version (`^5.90.0`)
- TypeScript versions should be consistent across apps

## Deployment Considerations

- Each remote can be deployed independently
- The host's `remotes` URLs must point to the deployed remote URLs (not localhost)
- Consider using environment variables for remote URLs in production:
  ```js
  remotes: {
    remoteGithub: `remoteGithub@${process.env.REMOTE_GITHUB_URL}/remoteEntry.js`,
  }
  ```
