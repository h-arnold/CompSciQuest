---
type: "query"
date: "2026-11-30T19:37:16.990759+00:00"
question: "Which nodes own the GitHub Pages deploy workflow steps and job dependencies?"
contributor: "graphify"
outcome: "useful"
source_nodes: ["github_workflows_deploy,github_workflows_deploy_jobs_build,github_workflows_deploy_jobs_deploy,github_workflows_deploy_deploy_needs"]
---

# Q: Which nodes own the GitHub Pages deploy workflow steps and job dependencies?

## Answer

deploy.yml nodes at .github/workflows/deploy.yml: L1 name/on, L9 permissions, L15 concurrency, L19 jobs, L20 build job (replaced by ci in CI-PAGES-GATE-01), L22 steps, L48 deploy job, L49 needs. Slice blocked: edit permission denies .github/workflows/** for code-implementer.

## Outcome

- Signal: useful

## Source Nodes

- github_workflows_deploy,github_workflows_deploy_jobs_build,github_workflows_deploy_jobs_deploy,github_workflows_deploy_deploy_needs