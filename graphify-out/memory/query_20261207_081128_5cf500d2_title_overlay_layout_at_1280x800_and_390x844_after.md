---
type: "query"
date: "2026-12-07T08:11:28.389354+00:00"
question: "title-overlay layout at 1280x800 and 390x844 after :has scoping"
contributor: "graphify"
outcome: "useful"
source_nodes: ["TitleScreen,GameWindow,src_ui_style,.overlayPresent()"]
---

# Q: title-overlay layout at 1280x800 and 390x844 after :has scoping

## Answer

Scoped :has viewport fill makes the boot overlay fit with no scrollbar at both viewports (734/734 and 810/810); after dismissal the window hugs content and the footer follows the workspace directly.

## Outcome

- Signal: useful

## Source Nodes

- TitleScreen,GameWindow,src_ui_style,.overlayPresent()