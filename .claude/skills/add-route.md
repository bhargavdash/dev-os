# Skill: Add a New Route / Nav Item

How to add a new navigation item to the host sidebar and connect it to a remote component.

## Prerequisites

- The remote app is already scaffolded and exposing a component
- The remote is wired in the host's `webpack.config.js`

## Steps

### 1. Update the NavItem type

In `apps/host-app/src/App.tsx`, add your new view to the union type:

```tsx
type NavItem = "dashboard" | "github" | "projects" | "notes" | "newFeature";
```

### 2. Add to navItems array

```tsx
const navItems: NavEntry[] = [
  // ...existing items
  { id: "newFeature", label: "New Feature", icon: "🔧", description: "Feature description" },
];
```

### 3. Add the lazy import

```tsx
const NewFeature = lazy(() => import("remoteApp/NewFeature"));
```

### 4. Add a skeleton fallback

Create a skeleton that matches the remote's layout shape:

```tsx
const NewFeatureSkeleton: React.FC = () => (
  <div className="animate-pulse max-w-4xl mx-auto space-y-4">
    <div className="h-7 bg-surface-700 rounded w-48" />
    <div className="h-4 bg-surface-700 rounded w-96" />
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-32 bg-surface-700 rounded-xl" />
      ))}
    </div>
  </div>
);
```

### 5. Add case in renderContent

```tsx
case "newFeature":
  return (
    <RemoteErrorBoundary name="New Feature">
      <Suspense fallback={<NewFeatureSkeleton />}>
        <NewFeature />
      </Suspense>
    </RemoteErrorBoundary>
  );
```

### 6. Test

1. Run `turbo dev`
2. Click the new nav item in the sidebar
3. Verify: skeleton appears briefly → remote component loads
4. Verify: error boundary works when remote is down (stop the remote's dev server and try)
5. Verify: sidebar highlighting shows the active item correctly
