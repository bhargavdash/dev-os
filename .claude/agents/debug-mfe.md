# Agent: Debug MFE Runtime Errors

Use this prompt template when debugging Webpack Module Federation issues at runtime.

## Diagnostic Prompt

When encountering an MFE error, follow this systematic debugging checklist:

### Step 1: Identify the Error Type

- [ ] `ScriptExternalLoadError` → Remote server not running
- [ ] `Shared module not available for eager consumption` → Bootstrap/eager config issue
- [ ] `Invalid hook call` → Duplicate React instances
- [ ] CORS error → Missing CORS headers in remote devServer
- [ ] `Container initialization failed` → Double-loading remoteEntry.js
- [ ] `Module not found` at build time → Missing type declaration or wrong `remotes` config
- [ ] `Module not found` at runtime → Mismatch between MF `name` and `remotes` key

### Step 2: Check All Dev Servers

```bash
# Are all servers running?
curl http://localhost:3000  # Host
curl http://localhost:3001/remoteEntry.js  # remote-github
curl http://localhost:3002/remoteEntry.js  # remote-projects
curl http://localhost:3003/remoteEntry.js  # remote-notes
```

If any curl fails, the corresponding app isn't running.

### Step 3: Verify MF Name Consistency

The `name` in the remote's `ModuleFederationPlugin` MUST match the key used in the host's `remotes`:

```
Remote webpack.config.js:     name: "remoteGithub"
                                      ^^^^^^^^^^^^
Host webpack.config.js:        remoteGithub: "remoteGithub@http://..."
                                ^^^^^^^^^^^^   ^^^^^^^^^^^^
                                (import alias) (Must match remote's name)
```

### Step 4: Check Shared Module Configuration

In ALL apps:
```js
shared: {
  react: { singleton: true, requiredVersion: "^18.2.0" },
  "react-dom": { singleton: true, requiredVersion: "^18.2.0" },
}
```

In the HOST only: add `eager: true`
In REMOTES: keep `eager: false` (default)

### Step 5: Check `publicPath`

Each remote's `output.publicPath` must match its served URL:
```
remote-github:   publicPath: "http://localhost:3001/"
remote-projects: publicPath: "http://localhost:3002/"
remote-notes:    publicPath: "http://localhost:3003/"
```

Without this, chunks loaded by `remoteEntry.js` will 404.

### Step 6: Browser DevTools

1. **Network tab**: Filter by `remoteEntry` — are they loading with 200 status?
2. **Console**: Check for React version mismatch — run `window.React.version` or `require('react').version`
3. **Sources tab**: Check that `remoteEntry.js` files are loaded as scripts
4. **Application tab**: Check if any service workers are caching stale `remoteEntry.js`

### Step 7: Nuclear Option

If nothing else works:
1. Stop all dev servers
2. Delete `node_modules` in all apps and root
3. Delete `dist` folders in all apps
4. `npm install` from root
5. `turbo dev`

## Common Fix Patterns

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| White screen, no errors | remoteEntry loaded but component not found | Check `exposes` path matches import |
| Hook error on remote component | Duplicate React | Ensure `singleton: true` everywhere |
| Remote works standalone, breaks in host | CORS or publicPath wrong | Add CORS headers, fix publicPath |
| Changes to remote not reflected | Browser cache | Hard refresh or disable cache in DevTools |
| Build succeeds, runtime fails | Type declarations exist but MF config wrong | Types only silence TS, check webpack config |
