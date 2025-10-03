# NPM package design: 
* I used Workspaces. 
* I kept one root package.json (at fintech-banking-platform/) that uses npm workspaces (or Yarn, or pnpm).* Each service still has its own package.json with service-specific deps.
* But shared dependencies (like express, typescript, jest) are installed once at the root.
* I used a monorepo with workspaces during development.
* Each service still has its own Dockerfile that installs only what it needs (so you don’t ship unused packages into containers).