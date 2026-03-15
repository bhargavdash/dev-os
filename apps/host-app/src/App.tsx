import React, { Suspense, lazy, useState } from "react";

// Lazy-load remote components via Module Federation
const GitHubExplorer = lazy(() => import("remoteGithub/GitHubExplorer"));
const ProjectShowcase = lazy(() => import("remoteProjects/ProjectShowcase"));
const TILFeed = lazy(() => import("remoteNotes/TILFeed"));

type NavItem = "dashboard" | "github" | "projects" | "notes";

interface NavEntry {
  id: NavItem;
  label: string;
  icon: string;
  description: string;
}

const navItems: NavEntry[] = [
  { id: "dashboard", label: "Dashboard", icon: "🏠", description: "Welcome to DevOS" },
  { id: "github", label: "GitHub Explorer", icon: "🔍", description: "Explore GitHub profiles" },
  { id: "projects", label: "Projects", icon: "🚀", description: "Featured project showcase" },
  { id: "notes", label: "Notes", icon: "📝", description: "Today I Learned entries" },
];

// Skeleton loaders matching each remote's shape
const GitHubSkeleton: React.FC = () => (
  <div className="animate-pulse space-y-6 max-w-4xl mx-auto">
    <div className="h-12 bg-surface-700 rounded-xl w-full" />
    <div className="flex items-center gap-6">
      <div className="w-24 h-24 rounded-full bg-surface-700 flex-shrink-0" />
      <div className="flex-1 space-y-3">
        <div className="h-6 bg-surface-700 rounded w-48" />
        <div className="h-4 bg-surface-700 rounded w-72" />
      </div>
    </div>
    <div className="grid grid-cols-4 gap-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-24 bg-surface-700 rounded-xl" />
      ))}
    </div>
    <div className="h-40 bg-surface-700 rounded-xl" />
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-20 bg-surface-700 rounded-xl" />
      ))}
    </div>
  </div>
);

const ProjectsSkeleton: React.FC = () => (
  <div className="animate-pulse max-w-5xl mx-auto">
    <div className="space-y-3 mb-8">
      <div className="h-7 bg-surface-700 rounded w-56" />
      <div className="h-4 bg-surface-700 rounded w-96" />
    </div>
    <div className="grid grid-cols-3 gap-6">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-surface-700 rounded-2xl h-72" />
      ))}
    </div>
  </div>
);

const NotesSkeleton: React.FC = () => (
  <div className="animate-pulse max-w-3xl mx-auto">
    <div className="space-y-3 mb-8">
      <div className="h-7 bg-surface-700 rounded w-48" />
      <div className="h-4 bg-surface-700 rounded w-80" />
    </div>
    <div className="space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-surface-700 rounded-xl h-40" />
      ))}
    </div>
  </div>
);

const DashboardView: React.FC = () => (
  <div className="max-w-4xl mx-auto">
    <div className="mb-8">
      <h1 className="text-4xl font-extrabold text-white mb-3">
        Welcome to{" "}
        <span className="bg-gradient-to-r from-accent-light to-purple-400 bg-clip-text text-transparent">
          DevOS
        </span>
      </h1>
      <p className="text-lg text-gray-400 max-w-2xl">
        Your personal developer dashboard — built with Micro-Frontend architecture
        using Webpack Module Federation. Each panel is an independently deployed React app.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
      {navItems.filter(n => n.id !== "dashboard").map((item) => (
        <div
          key={item.id}
          className="bg-surface-800 border border-surface-700 rounded-xl p-5 hover:border-accent/40 transition-all duration-300 hover:shadow-lg hover:shadow-accent/5"
        >
          <span className="text-3xl mb-3 block">{item.icon}</span>
          <h3 className="text-lg font-semibold text-white mb-1">{item.label}</h3>
          <p className="text-sm text-gray-400">{item.description}</p>
        </div>
      ))}
    </div>

    <div className="bg-surface-800 border border-surface-700 rounded-xl p-6">
      <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
        Architecture
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Host Shell", port: "3000", color: "#6366f1" },
          { label: "GitHub Remote", port: "3001", color: "#10b981" },
          { label: "Projects Remote", port: "3002", color: "#f59e0b" },
          { label: "Notes Remote", port: "3003", color: "#ec4899" },
        ].map((app) => (
          <div
            key={app.port}
            className="rounded-lg p-3 text-center border"
            style={{
              backgroundColor: `${app.color}10`,
              borderColor: `${app.color}30`,
            }}
          >
            <div className="text-xs font-mono text-gray-400 mb-1">:{app.port}</div>
            <div className="text-sm font-medium text-white">{app.label}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const ErrorFallback: React.FC<{ name: string; onRetry: () => void }> = ({ name, onRetry }) => (
  <div className="flex flex-col items-center justify-center py-20">
    <div className="text-4xl mb-4">⚠️</div>
    <h3 className="text-lg font-semibold text-white mb-2">Failed to load {name}</h3>
    <p className="text-sm text-gray-400 mb-4 text-center max-w-md">
      The remote app may not be running. Make sure all dev servers are started with{" "}
      <code className="text-accent-light bg-surface-700 px-1.5 py-0.5 rounded text-xs">turbo dev</code>
    </p>
    <button
      onClick={onRetry}
      className="px-4 py-2 bg-accent hover:bg-accent-dark text-white font-medium rounded-lg transition-colors text-sm"
    >
      Retry
    </button>
  </div>
);

class RemoteErrorBoundary extends React.Component<
  { name: string; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { name: string; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          name={this.props.name}
          onRetry={() => {
            this.setState({ hasError: false });
          }}
        />
      );
    }
    return this.props.children;
  }
}

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<NavItem>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const renderContent = () => {
    switch (activeView) {
      case "github":
        return (
          <RemoteErrorBoundary name="GitHub Explorer">
            <Suspense fallback={<GitHubSkeleton />}>
              <GitHubExplorer />
            </Suspense>
          </RemoteErrorBoundary>
        );
      case "projects":
        return (
          <RemoteErrorBoundary name="Project Showcase">
            <Suspense fallback={<ProjectsSkeleton />}>
              <ProjectShowcase />
            </Suspense>
          </RemoteErrorBoundary>
        );
      case "notes":
        return (
          <RemoteErrorBoundary name="TIL Feed">
            <Suspense fallback={<NotesSkeleton />}>
              <TILFeed />
            </Suspense>
          </RemoteErrorBoundary>
        );
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen bg-surface-900">
      {/* Sidebar */}
      <aside
        className={`sidebar-transition flex flex-col bg-surface-800 border-r border-surface-700 ${
          sidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-14 border-b border-surface-700 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            D
          </div>
          {!sidebarCollapsed && (
            <span className="text-lg font-bold text-white tracking-tight">
              Dev<span className="text-accent-light">OS</span>
            </span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-3 px-2 space-y-1">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-accent/15 text-accent-light border border-accent/20"
                    : "text-gray-400 hover:text-white hover:bg-surface-700 border border-transparent"
                } ${sidebarCollapsed ? "justify-center" : ""}`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <span className="text-lg flex-shrink-0">{item.icon}</span>
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Collapse Toggle */}
        <div className="px-2 py-3 border-t border-surface-700">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-surface-700 transition-colors text-sm"
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <span className={`transition-transform duration-300 ${sidebarCollapsed ? "rotate-180" : ""}`}>
              ◀
            </span>
            {!sidebarCollapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-14 bg-surface-800 border-b border-surface-700 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-white">
              {navItems.find((n) => n.id === activeView)?.label || "Dashboard"}
            </h2>
            <span className="text-xs text-gray-500 hidden sm:inline">
              {navItems.find((n) => n.id === activeView)?.description}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              All systems online
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
