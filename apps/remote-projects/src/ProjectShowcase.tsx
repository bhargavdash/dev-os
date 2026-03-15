import React from "react";
import { motion } from "framer-motion";
import "./index.css";

interface Project {
  id: number;
  title: string;
  description: string;
  techStack: string[];
  githubUrl: string;
  liveUrl: string;
  accent: string;
}

const projects: Project[] = [
  {
    id: 1,
    title: "CloudSync Dashboard",
    description:
      "A real-time cloud infrastructure monitoring dashboard with live metrics, alerting pipelines, and multi-region support. Features WebSocket-powered updates and interactive topology maps.",
    techStack: ["React", "TypeScript", "D3.js", "WebSocket", "AWS"],
    githubUrl: "https://github.com/example/cloudsync",
    liveUrl: "https://cloudsync.example.dev",
    accent: "#6366f1",
  },
  {
    id: 2,
    title: "Rustmark Compiler",
    description:
      "A Markdown-to-HTML compiler written in Rust with WASM bindings for browser use. Supports custom syntax extensions, live preview, and pluggable themes with sub-millisecond rendering.",
    techStack: ["Rust", "WebAssembly", "Node.js", "Markdown"],
    githubUrl: "https://github.com/example/rustmark",
    liveUrl: "https://rustmark.example.dev",
    accent: "#f59e0b",
  },
  {
    id: 3,
    title: "Neural Style Transfer API",
    description:
      "A production-grade REST API that applies neural artistic style transfer to images. Built with FastAPI, served via GPU-accelerated inference, and deployed on Kubernetes with auto-scaling.",
    techStack: ["Python", "PyTorch", "FastAPI", "Kubernetes", "Docker"],
    githubUrl: "https://github.com/example/neural-style",
    liveUrl: "https://neural-style.example.dev",
    accent: "#10b981",
  },
];

const techColors: Record<string, string> = {
  React: "#61dafb",
  TypeScript: "#3178c6",
  "D3.js": "#f9a03c",
  WebSocket: "#6366f1",
  AWS: "#ff9900",
  Rust: "#dea584",
  WebAssembly: "#654ff0",
  "Node.js": "#339933",
  Markdown: "#083fa1",
  Python: "#3776ab",
  PyTorch: "#ee4c2c",
  FastAPI: "#009688",
  Kubernetes: "#326ce5",
  Docker: "#2496ed",
};

const ProjectCard: React.FC<{ project: Project; index: number }> = ({ project, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.15 }}
    whileHover={{
      y: -8,
      transition: { duration: 0.25, ease: "easeOut" },
    }}
    className="group relative bg-surface-800 border border-surface-700 rounded-2xl overflow-hidden hover:shadow-2xl transition-shadow duration-300"
    style={{
      boxShadow: `0 0 0 0 ${project.accent}00`,
    }}
    onMouseEnter={(e) => {
      (e.currentTarget as HTMLElement).style.boxShadow = `0 20px 60px -15px ${project.accent}33`;
    }}
    onMouseLeave={(e) => {
      (e.currentTarget as HTMLElement).style.boxShadow = `0 0 0 0 ${project.accent}00`;
    }}
  >
    {/* Accent top border */}
    <div className="h-1 w-full" style={{ backgroundColor: project.accent }} />

    <div className="p-6 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold text-white"
          style={{ backgroundColor: `${project.accent}22`, color: project.accent }}
        >
          {project.title[0]}
        </div>
        <div className="flex gap-2">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg bg-surface-700 hover:bg-surface-200/10 text-gray-400 hover:text-white transition-colors"
            title="View on GitHub"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
          </a>
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-lg bg-surface-700 hover:bg-surface-200/10 text-gray-400 hover:text-white transition-colors"
            title="View Live"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
            </svg>
          </a>
        </div>
      </div>

      {/* Title & Description */}
      <h3 className="text-lg font-bold text-white mb-2 group-hover:text-opacity-100 transition-colors">
        {project.title}
      </h3>
      <p className="text-sm text-gray-400 leading-relaxed mb-4 flex-1">
        {project.description}
      </p>

      {/* Tech Stack */}
      <div className="flex flex-wrap gap-2">
        {project.techStack.map((tech) => (
          <span
            key={tech}
            className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium"
            style={{
              backgroundColor: `${techColors[tech] || "#6b7280"}15`,
              color: techColors[tech] || "#9ca3af",
              border: `1px solid ${techColors[tech] || "#6b7280"}30`,
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: techColors[tech] || "#6b7280" }}
            />
            {tech}
          </span>
        ))}
      </div>
    </div>
  </motion.div>
);

const ProjectShowcase: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">Featured Projects</h2>
        <p className="text-gray-400">
          A curated collection of projects showcasing full-stack development, systems programming, and AI/ML.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>
    </div>
  );
};

export default ProjectShowcase;
