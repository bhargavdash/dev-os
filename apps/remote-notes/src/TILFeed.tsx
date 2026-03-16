import React from "react";
import { Calendar } from "lucide-react";
import "./index.css";

interface TILEntry {
  id: number;
  title: string;
  date: string;
  body: string;
  tags: string[];
}

const tagColors: Record<string, { bg: string; text: string; border: string }> = {
  MFE: { bg: "#6366f115", text: "#818cf8", border: "#6366f130" },
  Webpack: { bg: "#8dd6f915", text: "#8dd6f9", border: "#8dd6f930" },
  React: { bg: "#61dafb15", text: "#61dafb", border: "#61dafb30" },
  TypeScript: { bg: "#3178c615", text: "#60a5fa", border: "#3178c630" },
  SSE: { bg: "#f59e0b15", text: "#fbbf24", border: "#f59e0b30" },
  Performance: { bg: "#10b98115", text: "#34d399", border: "#10b98130" },
  Hooks: { bg: "#ec489915", text: "#f472b6", border: "#ec489930" },
  Architecture: { bg: "#8b5cf615", text: "#a78bfa", border: "#8b5cf630" },
  CSS: { bg: "#06b6d415", text: "#22d3ee", border: "#06b6d430" },
  DevTools: { bg: "#ef444415", text: "#f87171", border: "#ef444430" },
  Security: { bg: "#f9731515", text: "#fb923c", border: "#f9731530" },
  Patterns: { bg: "#14b8a615", text: "#2dd4bf", border: "#14b8a630" },
};

const entries: TILEntry[] = [
  {
    id: 1,
    title: "Module Federation lets you share live code between apps at runtime",
    date: "2026-03-14",
    body: "Unlike npm packages that are bundled at build time, Module Federation loads remote modules at runtime via remoteEntry.js. This means you can deploy a remote independently, and the host picks up the change without rebuilding. The key is the `shared` config — marking React as a singleton prevents duplicate React instances, which would break hooks.",
    tags: ["MFE", "Webpack", "Architecture"],
  },
  {
    id: 2,
    title: "Server-Sent Events (SSE) are simpler than WebSockets for one-way data",
    date: "2026-03-12",
    body: "If your server only needs to push data to the client (like notifications, live logs, or stock tickers), SSE is far simpler than WebSockets. It uses a regular HTTP connection with `text/event-stream` content type. The browser automatically reconnects on disconnect. I used EventSource API: `new EventSource('/api/stream')` — no library needed.",
    tags: ["SSE", "Performance"],
  },
  {
    id: 3,
    title: "useCallback and useMemo have real costs — don't overuse them",
    date: "2026-03-10",
    body: "I realized that wrapping every function in useCallback adds memory overhead for the memoization itself. React's reconciliation is already fast for most cases. The rule of thumb: use useCallback when passing callbacks to memoized child components (React.memo), and useMemo only for genuinely expensive computations. Profile first, optimize second.",
    tags: ["React", "Hooks", "Performance"],
  },
  {
    id: 4,
    title: "Webpack's Module Federation `eager` flag controls when shared modules load",
    date: "2026-03-08",
    body: "Setting `eager: true` on a shared module means it gets bundled into the initial chunk instead of being loaded asynchronously. This is necessary for the app's entry point (bootstrap pattern). Without it, you get the 'Shared module is not available for eager consumption' error. The fix: create a bootstrap.tsx that dynamically imports your App.",
    tags: ["Webpack", "MFE"],
  },
  {
    id: 5,
    title: "TypeScript's `satisfies` operator validates without widening the type",
    date: "2026-03-05",
    body: "Using `as const satisfies Config` gives you the best of both worlds: the value is validated against the Config type, but TypeScript keeps the narrow literal types for autocomplete. Before `satisfies`, you had to choose between type safety (`variable: Type`) and narrow inference (`as const`). This is a game changer for config objects.",
    tags: ["TypeScript", "Patterns"],
  },
  {
    id: 6,
    title: "CSS Container Queries let components adapt to their container, not the viewport",
    date: "2026-03-03",
    body: "In a Micro-Frontend architecture, media queries break because a remote component doesn't know how much space the host gives it. Container queries (`@container`) solve this perfectly — styles respond to the component's parent container width. Use `container-type: inline-size` on the wrapper, then `@container (min-width: 400px)` in your CSS.",
    tags: ["CSS", "MFE", "Architecture"],
  },
];

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

const getRelativeTime = (dateStr: string): string => {
  const now = new Date();
  const date = new Date(dateStr);
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "today";
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return `${Math.floor(diffDays / 30)}mo ago`;
};

interface TILCardProps {
  entry: TILEntry;
  index: number;
  isLatest?: boolean;
}

const TILCard: React.FC<TILCardProps> = ({ entry, index, isLatest }) => (
  <div
    className={`bg-surface-800 border border-surface-700 rounded-lg transition-all duration-300 hover:shadow-card-hover hover:border-surface-600 ${
      isLatest ? "p-6 border-l-2 border-l-accent" : "p-5"
    }`}
    style={{ animationDelay: `${index * 80}ms` }}
  >
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-1.5 text-2xs text-surface-500 font-mono">
        <Calendar size={12} />
        <time dateTime={entry.date}>{formatDate(entry.date)}</time>
        <span className="text-surface-600">·</span>
        <span>{getRelativeTime(entry.date)}</span>
      </div>
      {isLatest && (
        <span className="text-2xs font-medium text-accent-light bg-accent/10 px-2 py-0.5 rounded-md">
          Latest
        </span>
      )}
    </div>

    <h3 className={`font-semibold text-surface-200 mb-3 leading-snug ${isLatest ? "text-lg" : "text-base"}`}>
      {entry.title}
    </h3>

    <p className="text-sm text-surface-300 leading-relaxed mb-4">
      {entry.body}
    </p>

    <div className="flex flex-wrap gap-1.5">
      {entry.tags.map((tag) => {
        const colors = tagColors[tag] || {
          bg: "#6b728015",
          text: "#9ca3af",
          border: "#6b728030",
        };
        return (
          <span
            key={tag}
            className="inline-flex items-center text-xs px-2 py-0.5 rounded-md font-medium"
            style={{
              backgroundColor: colors.bg,
              color: colors.text,
              border: `1px solid ${colors.border}`,
            }}
          >
            {tag}
          </span>
        );
      })}
    </div>
  </div>
);

const TILFeed: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <span className="text-2xs font-medium text-surface-500 uppercase tracking-widest">
          Feed
        </span>
        <h2 className="text-xl font-semibold text-surface-100 mt-1">Today I Learned</h2>
        <p className="text-sm text-surface-400 mt-2">
          Bite-sized learnings from the frontend trenches — one insight at a time.
        </p>
      </div>

      <div className="space-y-3 max-h-[calc(100vh-12rem)] overflow-y-auto pr-2">
        {entries.map((entry, index) => (
          <TILCard key={entry.id} entry={entry} index={index} isLatest={index === 0} />
        ))}
      </div>
    </div>
  );
};

export default TILFeed;
