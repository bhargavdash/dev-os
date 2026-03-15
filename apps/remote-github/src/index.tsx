import React from "react";
import ReactDOM from "react-dom/client";
import GitHubExplorer from "./GitHubExplorer";
import "./index.css";

const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <div className="min-h-screen bg-surface-900 p-6">
      <GitHubExplorer />
    </div>
  </React.StrictMode>
);
