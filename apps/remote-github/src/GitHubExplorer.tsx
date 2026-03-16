import React, { useState, useEffect, useCallback } from "react";
import { Search, Package, Star, GitFork, AlertTriangle, ExternalLink, type LucideIcon } from "lucide-react";
import "./index.css";

interface GitHubUser {
  login: string;
  avatar_url: string;
  name: string | null;
  bio: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  html_url: string;
}

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  html_url: string;
  updated_at: string;
}

const languageColors: Record<string, string> = {
  JavaScript: "#f7df1e",
  TypeScript: "#3178c6",
  Python: "#3776ab",
  Java: "#ed8b00",
  Go: "#00add8",
  Rust: "#dea584",
  Ruby: "#cc342d",
  "C++": "#00599c",
  C: "#555555",
  "C#": "#239120",
  PHP: "#777bb4",
  Swift: "#fa7343",
  Kotlin: "#7f52ff",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Dart: "#0175c2",
  Vue: "#42b883",
  Scala: "#dc322f",
};

const Skeleton: React.FC = () => (
  <div className="space-y-6">
    <div className="flex items-center gap-6">
      <div className="w-24 h-24 rounded-full bg-surface-750 skeleton-shimmer" />
      <div className="flex-1 space-y-3">
        <div className="h-6 bg-surface-750 skeleton-shimmer rounded w-48" />
        <div className="h-4 bg-surface-750 skeleton-shimmer rounded w-72" />
      </div>
    </div>
    <div className="grid grid-cols-3 gap-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className={`h-24 bg-surface-750 skeleton-shimmer rounded-lg ${i === 0 ? "col-span-1 md:col-span-1" : ""}`} />
      ))}
    </div>
    <div className="h-32 bg-surface-750 skeleton-shimmer rounded-lg" />
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-20 bg-surface-750 skeleton-shimmer rounded-lg" />
      ))}
    </div>
  </div>
);

interface KPICardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  featured?: boolean;
}

const KPICard: React.FC<KPICardProps> = ({ label, value, icon: Icon, featured }) => (
  <div
    className={`bg-surface-800 border rounded-lg p-4 flex flex-col items-center justify-center gap-2 transition-all duration-300 hover:shadow-card-hover hover:border-surface-600 ${
      featured
        ? "border-accent/20 shadow-glow-sm"
        : "border-surface-700"
    }`}
  >
    <Icon size={20} className="text-surface-400" />
    <span className={`font-bold text-surface-100 ${featured ? "text-3xl" : "text-2xl"}`}>
      {value.toLocaleString()}
    </span>
    <span className="text-2xs text-surface-500 uppercase tracking-widest font-medium">{label}</span>
  </div>
);

const LanguageBar: React.FC<{ languages: Record<string, number> }> = ({ languages }) => {
  const total = Object.values(languages).reduce((a, b) => a + b, 0);
  const sorted = Object.entries(languages)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <div className="bg-surface-800 border border-surface-700 rounded-lg p-5">
      <h3 className="text-2xs font-medium text-surface-500 uppercase tracking-widest mb-4">
        Top Languages
      </h3>
      <div className="flex h-1.5 rounded-full overflow-hidden mb-4 bg-surface-700">
        {sorted.map(([lang, count]) => (
          <div
            key={lang}
            style={{
              width: `${(count / total) * 100}%`,
              backgroundColor: languageColors[lang] || "#6b7280",
            }}
            className="transition-all duration-500"
            title={`${lang}: ${Math.round((count / total) * 100)}%`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        {sorted.map(([lang, count]) => (
          <div key={lang} className="flex items-center gap-1.5 text-xs text-surface-400">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: languageColors[lang] || "#6b7280" }}
            />
            <span>{lang}</span>
            <span className="text-surface-500">{Math.round((count / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const RepoCard: React.FC<{ repo: GitHubRepo }> = ({ repo }) => (
  <a
    href={repo.html_url}
    target="_blank"
    rel="noopener noreferrer"
    className="block bg-surface-800 border border-surface-700 rounded-lg p-4 shadow-card hover:shadow-card-hover hover:border-surface-600 transition-all duration-300 group"
  >
    <div className="flex items-start justify-between mb-2">
      <h4 className="font-semibold text-surface-200 group-hover:text-accent-light transition-colors truncate text-sm">
        {repo.name}
      </h4>
      <div className="flex items-center gap-3 text-surface-500 flex-shrink-0 ml-3">
        <span className="flex items-center gap-1 text-2xs font-mono">
          <Star size={12} /> {repo.stargazers_count.toLocaleString()}
        </span>
        <span className="flex items-center gap-1 text-2xs font-mono">
          <GitFork size={12} /> {repo.forks_count.toLocaleString()}
        </span>
      </div>
    </div>
    <p className="text-sm text-surface-400 line-clamp-2 mb-3">
      {repo.description || "No description provided"}
    </p>
    {repo.language && (
      <span className="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-md bg-surface-750 text-surface-300">
        <span
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: languageColors[repo.language] || "#6b7280" }}
        />
        {repo.language}
      </span>
    )}
  </a>
);

const GitHubExplorer: React.FC = () => {
  const [username, setUsername] = useState("gaearon");
  const [searchInput, setSearchInput] = useState("gaearon");
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (uname: string) => {
    setLoading(true);
    setError(null);
    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${uname}`),
        fetch(`https://api.github.com/users/${uname}/repos?per_page=100&sort=stars`),
      ]);
      if (!userRes.ok) throw new Error(`User "${uname}" not found`);
      const userData: GitHubUser = await userRes.json();
      const reposData: GitHubRepo[] = await reposRes.json();
      setUser(userData);
      setRepos(reposData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch data");
      setUser(null);
      setRepos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(username);
  }, [username, fetchData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setUsername(searchInput.trim());
    }
  };

  const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);
  const totalForks = repos.reduce((sum, r) => sum + r.forks_count, 0);

  const languages = repos.reduce<Record<string, number>>((acc, repo) => {
    if (repo.language) {
      acc[repo.language] = (acc[repo.language] || 0) + 1;
    }
    return acc;
  }, {});

  const topRepos = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 8);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Search Bar */}
      <form onSubmit={handleSearch}>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-500" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search GitHub username..."
              className="w-full pl-11 pr-4 py-2.5 bg-surface-850 border border-surface-700/50 rounded-lg text-surface-200 placeholder-surface-500 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-accent hover:bg-accent-dark text-white font-medium rounded-lg transition-all duration-200 shadow-glow-sm hover:shadow-glow-md text-sm"
          >
            Explore
          </button>
        </div>
      </form>

      {loading && <Skeleton />}

      {error && (
        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-lg text-sm">
          <AlertTriangle size={16} />
          {error}
        </div>
      )}

      {!loading && !error && user && (
        <>
          {/* Profile Card */}
          <div className="bg-surface-800 border border-surface-700 rounded-lg p-6 flex items-center gap-6">
            <img
              src={user.avatar_url}
              alt={user.name || user.login}
              className="w-20 h-20 rounded-full ring-1 ring-surface-700"
            />
            <div>
              <h2 className="text-xl font-semibold text-surface-100">{user.name || user.login}</h2>
              <a
                href={user.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-surface-400 hover:text-accent-light transition-colors"
              >
                @{user.login}
                <ExternalLink size={10} />
              </a>
              {user.bio && <p className="text-sm text-surface-400 mt-2 max-w-md">{user.bio}</p>}
            </div>
          </div>

          {/* KPI Cards — Stars featured */}
          <div className="grid grid-cols-3 gap-4">
            <KPICard label="Total Stars" value={totalStars} icon={Star} featured />
            <KPICard label="Repositories" value={user.public_repos} icon={Package} />
            <KPICard label="Total Forks" value={totalForks} icon={GitFork} />
          </div>

          {/* Language Bar */}
          {Object.keys(languages).length > 0 && <LanguageBar languages={languages} />}

          {/* Repo List */}
          <div>
            <h3 className="text-2xs font-medium text-surface-500 uppercase tracking-widest mb-4">
              Top Repositories
            </h3>
            <div className="grid gap-3">
              {topRepos.map((repo) => (
                <RepoCard key={repo.id} repo={repo} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default GitHubExplorer;
