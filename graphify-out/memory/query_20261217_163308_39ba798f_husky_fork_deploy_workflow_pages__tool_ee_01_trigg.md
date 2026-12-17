---
type: "query"
date: "2026-12-17T16:33:08.168394+00:00"
question: "husky fork deploy workflow pages (TOOL-EE-01 trigger arrangement)"
contributor: "graphify"
outcome: "useful"
source_nodes: ["github_workflows_deploy,husky_post_merge__entry,docs_developer_ci_gate_order"]
---

# Q: husky fork deploy workflow pages (TOOL-EE-01 trigger arrangement)

## Answer

deploy.yml trigger nodes at .github/workflows/deploy.yml L1-L27 (github_workflows_deploy*), post-merge script nodes at .husky/post-merge L1, ci.md heading nodes L1/L22/L61, content-toolchain Post-merge regeneration L492

## Outcome

- Signal: useful

## Source Nodes

- github_workflows_deploy,husky_post_merge__entry,docs_developer_ci_gate_order