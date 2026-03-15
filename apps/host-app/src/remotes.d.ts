// Type declarations for remote modules loaded via Module Federation
declare module "remoteGithub/GitHubExplorer" {
  const GitHubExplorer: React.ComponentType;
  export default GitHubExplorer;
}

declare module "remoteProjects/ProjectShowcase" {
  const ProjectShowcase: React.ComponentType;
  export default ProjectShowcase;
}

declare module "remoteNotes/TILFeed" {
  const TILFeed: React.ComponentType;
  export default TILFeed;
}
