---
type: "query"
date: "2026-12-06T23:27:49.145801+00:00"
question: "requiredFlags() quiz-passed has-item conversationTransfer() protected item authored transfer"
contributor: "graphify"
outcome: "useful"
source_nodes: ["requiredFlags(),isItemRequiredByUnsolvedPuzzle(),conversationTransfer(),ConditionEvaluator,transferItem(),PROTECTED_ITEM_REFUSAL"]
---

# Q: requiredFlags() quiz-passed has-item conversationTransfer() protected item authored transfer

## Answer

requiredFlags() maps quiz-passed to quiz-passed:<quizId> and collects has-item item IDs; conversationTransfer() honours an authored transfer before the protected-item refusal. Existing owners: ConditionEvaluator reads the quiz flag, EffectApplier transferItem applies moves, PuzzleItemProtection owns protection.

## Outcome

- Signal: useful

## Source Nodes

- requiredFlags(),isItemRequiredByUnsolvedPuzzle(),conversationTransfer(),ConditionEvaluator,transferItem(),PROTECTED_ITEM_REFUSAL