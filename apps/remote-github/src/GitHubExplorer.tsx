import React, { useState, useEffect, useCallback } from "react";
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
  <div className="animate-pulse space-y-6">
    <div className="flex items-center gap-6">
      <div className="w-24 h-24 rounded-full bg-surface-700" />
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
    <div className="h-48 bg-surface-700 rounded-xl" />
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-20 bg-surface-700 rounded-xl" />
      ))}
    </div>
  </div>
);

const KPICard: React.FC<{ label: string; value: number; icon: string }> = ({
  label,
  value,
  icon,
}) => (
  <div className="bg-surface-800 border border-surface-700 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:border-accent/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent/5">
    <span className="text-2xl">{icon}</span>
    <span className="text-2xl font-bold text-white">{value.toLocaleString()}</span>
    <span className="text-xs text-gray-400 uppercase tracking-wider font-medium">{label}</span>
  </div>
);

const LanguageBar: React.FC<{ languages: Record<string, number> }> = ({ languages }) => {
  const total = Object.values(languages).reduce((a, b) => a + b, 0);
  const sorted = Object.entries(languages)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  return (
    <div className="bg-surface-800 border border-surface-700 rounded-xl p-5">
      <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
        Top Languages
      </h3>
      <div className="flex h-3 rounded-full overflow-hidden mb-4 bg-surface-700">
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
          <div key={lang} className="flex items-center gap-1.5 text-xs text-gray-400">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: languageColors[lang] || "#6b7280" }}
            />
            <span>{lang}</span>
            <span className="text-gray-500">{Math.round((count / total) * 100)}%</span>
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
    className="block bg-surface-800 border border-surface-700 rounded-xl p-4 hover:border-accent/50 transition-all duration-300 hover:shadow-lg hover:shadow-accent/5 group"
  >
    <div className="flex items-start justify-between mb-2">
      <h4 className="font-semibold text-white group-hover:text-accent-light transition-colors truncate">
        {repo.name}
      </h4>
      <div className="flex items-center gap-3 text-xs text-gray-400 flex-shrink-0 ml-3">
        <span className="flex items-center gap-1">
          ⭐ {repo.stargazers_count.toLocaleString()}
        </span>
        <span className="flex items-center gap-1">
          🍴 {repo.forks_count.toLocaleString()}
        </span>
      </div>
    </div>
    <p className="text-sm text-gray-400 line-clamp-2 mb-3">
      {repo.description || "No description provided"}
    </p>
    {repo.language && (
      <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-surface-700 text-gray-300">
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
      <form onSubmit={handleSearch} className="relative">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">
              🔍
            </span>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search GitHub username..."
              className="w-full pl-12 pr-4 py-3 bg-surface-800 border border-surface-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-all"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 bg-accent hover:bg-accent-dark text-white font-medium rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-accent/25"
          >
            Explore
          </button>
        </div>
      </form>

      {loading && <Skeleton />}

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-5 py-4 rounded-xl text-center">
          {error}
        </div>
      )}

      {!loading && !error && user && (
        <>
          {/* Profile Card */}
          <div className="bg-surface-800 border border-surface-700 rounded-xl p-6 flex items-center gap-6">
            <img
              src={user.avatar_url}
              alt={user.name || user.login}
              className="w-24 h-24 rounded-full ring-2 ring-accent/30"
            />
            <div>
              <h2 className="text-2xl font-bold text-white">{user.name || user.login}</h2>
              <a
                href={user.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-accent-light hover:underline"
              >
                @{user.login}
              </a>
              {user.bio && <p className="text-sm text-gray-400 mt-2 max-w-md">{user.bio}</p>}
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KPICard label="Repositories" value={user.public_repos} icon="📦" />
            <KPICard label="Total Stars" value={totalStars} icon="⭐" />
            <KPICard label="Total Forks" value={totalForks} icon="🍴" />
            <KPICard label="Gists" value={user.public_gists} icon="📝" />
          </div>

          {/* Language Bar */}
          {Object.keys(languages).length > 0 && <LanguageBar languages={languages} />}

          {/* Repo List */}
          <div>
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-4">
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
