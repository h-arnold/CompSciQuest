---
type: "query"
date: "2026-12-10T06:11:42.872481+00:00"
question: "Terminal submit terminal-enter Enter button FS7 browser QA seam"
contributor: "graphify"
outcome: "useful"
source_nodes: ["Terminal,.submit(),.syncEnterButton(),enterButton()"]
---

# Q: Terminal submit terminal-enter Enter button FS7 browser QA seam

## Answer

Terminal owns input+Enter button in src/ui/Terminal.ts; .submit() L63 shared by input Enter keydown and .terminal-enter click; .syncEnterButton() L37 disables on blank/whitespace. Browser QA on port 5199 confirmed FS7-05/07/11/12 pass with two minor observations (disabled visually identical, focus drops to BODY after button submit).

## Outcome

- Signal: useful

## Source Nodes

- Terminal,.submit(),.syncEnterButton(),enterButton()