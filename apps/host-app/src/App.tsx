import React, { Suspense, lazy, useState } from "react";
import {
  LayoutDashboard,
  Search,
  Rocket,
  BookOpen,
  ChevronLeft,
  AlertTriangle,
  Zap,
  type LucideIcon,
} from "lucide-react";

// Lazy-load remote components via Module Federation
const GitHubExplorer = lazy(() => import("remoteGithub/GitHubExplorer"));
const ProjectShowcase = lazy(() => import("remoteProjects/ProjectShowcase"));
const TILFeed = lazy(() => import("remoteNotes/TILFeed"));

type NavItem = "dashboard" | "github" | "projects" | "notes";

interface NavEntry {
  id: NavItem;
  label: string;
  icon: LucideIcon;
  description: string;
}

const navItems: NavEntry[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, description: "Overview" },
  { id: "github", label: "GitHub", icon: Search, description: "Explore GitHub profiles" },
  { id: "projects", label: "Projects", icon: Rocket, description: "Featured work" },
  { id: "notes", label: "Notes", icon: BookOpen, description: "Today I Learned" },
];

const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
};

// Skeleton loaders with shimmer animation
const GitHubSkeleton: React.FC = () => (
  <div className="space-y-6 max-w-4xl mx-auto">
    <div className="h-12 bg-surface-750 skeleton-shimmer rounded-lg w-full" />
    <div className="flex items-center gap-6">
      <div className="w-24 h-24 rounded-full bg-surface-750 skeleton-shimmer flex-shrink-0" />
      <div className="flex-1 space-y-3">
        <div className="h-6 bg-surface-750 skeleton-shimmer rounded w-48" />
        <div className="h-4 bg-surface-750 skeleton-shimmer rounded w-72" />
      </div>
    </div>
    <div className="grid grid-cols-3 gap-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-24 bg-surface-750 skeleton-shimmer rounded-lg" />
      ))}
    </div>
    <div className="h-40 bg-surface-750 skeleton-shimmer rounded-lg" />
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-20 bg-surface-750 skeleton-shimmer rounded-lg" />
      ))}
    </div>
  </div>
);

const ProjectsSkeleton: React.FC = () => (
  <div className="max-w-5xl mx-auto">
    <div className="space-y-3 mb-8">
      <div className="h-7 bg-surface-750 skeleton-shimmer rounded w-56" />
      <div className="h-4 bg-surface-750 skeleton-shimmer rounded w-96" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="md:col-span-2 bg-surface-750 skeleton-shimmer rounded-xl h-56" />
      <div className="bg-surface-750 skeleton-shimmer rounded-xl h-64" />
      <div className="bg-surface-750 skeleton-shimmer rounded-xl h-64" />
    </div>
  </div>
);

const NotesSkeleton: React.FC = () => (
  <div className="max-w-3xl mx-auto">
    <div className="space-y-3 mb-8">
      <div className="h-7 bg-surface-750 skeleton-shimmer rounded w-48" />
      <div className="h-4 bg-surface-750 skeleton-shimmer rounded w-80" />
    </div>
    <div className="space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-surface-750 skeleton-shimmer rounded-lg h-36" />
      ))}
    </div>
  </div>
);

const DashboardView: React.FC<{ onNavigate: (view: NavItem) => void }> = ({ onNavigate }) => {
  const modules = [
    { name: "Host Shell", port: "3000", color: "#6366f1" },
    { name: "GitHub", port: "3001", color: "#10b981" },
    { name: "Projects", port: "3002", color: "#f59e0b" },
    { name: "Notes", port: "3003", color: "#ec4899" },
  ];

  const cards = navItems.filter((n) => n.id !== "dashboard");

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-10">
        <span className="text-2xs font-medium text-surface-500 uppercase tracking-widest">
          Dashboard
        </span>
        <h1 className="text-xl font-semibold text-surface-100 mt-1">
          {getGreeting()}, developer
        </h1>
        <p className="text-sm text-surface-400 mt-2 max-w-lg">
          Your personal developer dashboard — each panel is an independently deployed micro-frontend.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {/* Featured card — GitHub Explorer */}
        {(() => {
          const featured = cards[0];
          const FeaturedIcon = featured.icon;
          return (
            <button
              onClick={() => onNavigate(featured.id)}
              className="md:col-span-2 group bg-surface-800 border border-surface-700 rounded-xl p-6 text-left hover:border-surface-600 hover:shadow-card-hover transition-all duration-300 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative">
                <FeaturedIcon size={22} className="text-surface-500 group-hover:text-accent-light transition-colors mb-3" />
                <h3 className="text-base font-semibold text-surface-200 mb-1">{featured.label}</h3>
                <p className="text-sm text-surface-400">{featured.description}</p>
              </div>
            </button>
          );
        })()}

        {/* Standard cards */}
        {cards.slice(1).map((item) => {
          const ItemIcon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="group bg-surface-800 border border-surface-700 rounded-xl p-5 text-left hover:border-surface-600 hover:shadow-card-hover transition-all duration-300"
            >
              <ItemIcon size={20} className="text-surface-500 group-hover:text-accent-light transition-colors mb-3" />
              <h3 className="text-base font-semibold text-surface-200 mb-1">{item.label}</h3>
              <p className="text-sm text-surface-400">{item.description}</p>
            </button>
          );
        })}
      </div>

      {/* Module status */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-2xs text-surface-500">
        <span className="font-medium uppercase tracking-widest">Modules</span>
        {modules.map((m) => (
          <span key={m.port} className="flex items-center gap-1.5">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: m.color }}
            />
            <span>{m.name}</span>
            <span className="font-mono text-surface-600">:{m.port}</span>
          </span>
        ))}
      </div>
    </div>
  );
};

const ErrorFallback: React.FC<{ name: string; onRetry: () => void }> = ({ name, onRetry }) => (
  <div className="flex flex-col items-center justify-center py-20">
    <AlertTriangle size={28} className="text-amber-400 mb-4" />
    <h3 className="text-base font-semibold text-surface-200 mb-2">Failed to load {name}</h3>
    <p className="text-sm text-surface-400 mb-5 text-center max-w-md">
      The remote app may not be running. Make sure all dev servers are started with{" "}
      <code className="text-accent-light bg-surface-750 px-1.5 py-0.5 rounded text-xs">turbo dev</code>
    </p>
    <button
      onClick={onRetry}
      className="px-4 py-2 bg-surface-800 border border-surface-700 text-surface-200 hover:bg-surface-750 hover:border-surface-600 font-medium rounded-lg transition-all text-sm"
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
        return <DashboardView onNavigate={setActiveView} />;
    }
  };

  return (
    <div className="flex h-screen bg-surface-900">
      {/* Sidebar */}
      <aside
        className={`sidebar-transition flex flex-col bg-surface-950 border-r border-surface-700/50 ${
          sidebarCollapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-14 border-b border-surface-700/50 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
            <Zap size={16} className="text-accent-light" />
          </div>
          {!sidebarCollapsed && (
            <span className="text-sm font-semibold text-surface-200 tracking-tight">
              Dev<span className="text-accent-light">OS</span>
            </span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-3 px-2 space-y-0.5">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`relative w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-surface-800 text-surface-100 font-medium"
                    : "text-surface-400 hover:text-surface-200 hover:bg-surface-850"
                } ${sidebarCollapsed ? "justify-center" : ""}`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-accent rounded-full" />
                )}
                <Icon size={18} className="flex-shrink-0" />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Collapse Toggle */}
        <div className="px-2 py-3 border-t border-surface-700/50">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-surface-500 hover:text-surface-300 hover:bg-surface-850 transition-colors text-sm"
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronLeft
              size={16}
              className={`transition-transform duration-300 ${sidebarCollapsed ? "rotate-180" : ""}`}
            />
            {!sidebarCollapsed && <span className="text-xs">Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-14 bg-surface-900/80 backdrop-blur-md border-b border-surface-700/30 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-medium text-surface-200">
              {navItems.find((n) => n.id === activeView)?.label || "Dashboard"}
            </h2>
            <span className="text-2xs text-surface-500 hidden sm:inline">
              {navItems.find((n) => n.id === activeView)?.description}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ring-2 ring-emerald-400/20" />
            <span className="text-2xs text-surface-500">Operational</span>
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
