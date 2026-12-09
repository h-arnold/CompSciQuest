// Regression guard for the accepted Assistance Ward calibration reply
// (w6-ward-regeneration). The response is derived from the generated authored
// bundle, never copy-pinned, and rendered through the block Markdown seam with
// the fake DOM from tests/fixtures/ui.ts. No real DOM, network, storage, clock
// or random source is used.
import { afterEach, beforeEach, expect, it } from 'vitest';
import { authoredBundle } from '../fixtures/authored';
import {
  FakeDocument,
  FakeElement,
  installFakeDocument,
  restoreDocument,
} from '../fixtures/ui';

const CALIBRATION_TOPIC_ID = 'topic-ai-ward-calibration';
const ORDERED_LIST = 'OL';
const LIST_ITEM = 'LI';
const EXPECTED_ITEMS = 5;

interface Renderer {
  readonly renderBlock: (text: string) => readonly Node[];
}

beforeEach(() => {
  installFakeDocument(new FakeDocument());
});

afterEach(() => {
  restoreDocument();
});

// Loaded per test so a red run names the regression rather than failing at
// collection while the renderer module is absent.
async function loadRenderer(): Promise<Renderer> {
  return import('../../src/ui/markdown/renderMarkdown');
}

function fakeNode(node: Node): FakeElement {
  if (!(node instanceof FakeElement)) {
    throw new TypeError('Renderer returned a node that is not a fake DOM node');
  }
  return node;
}

function tree(root: FakeElement): FakeElement[] {
  return [root, ...root.children.flatMap((child) => tree(child))];
}

function renderedElements(nodes: readonly Node[]): FakeElement[] {
  return nodes.flatMap((node) => tree(fakeNode(node)));
}

function authoredResponses(topicId: string): readonly string[] {
  const topic = authoredBundle.conversationTopics.getById(topicId);
  if (topic === undefined) {
    throw new Error(`Authored topic '${topicId}' is missing from the bundle.`);
  }
  return topic.responses.map((response, index) => {
    if (typeof response !== 'string') {
      throw new TypeError(
        `Authored reply ${index} of '${topicId}' is conditional text, not plain prose.`,
      );
    }
    return response;
  });
}

// A reply is the checklist when it renders as exactly one ordered list whose
// children are all non-empty list items. Other replies render as prose and
// return undefined. This identifies the checklist by shape, not by index or
// pinned copy.
function checklistItemCount(
  elements: readonly FakeElement[],
): number | undefined {
  const orderedLists = elements.filter(
    (element) => element.tagName === ORDERED_LIST,
  );
  if (orderedLists.length !== 1) {
    return undefined;
  }
  const [list] = orderedLists;
  if (list === undefined) {
    return undefined;
  }
  const children = list.children;
  return children.some(
    (child) => child.tagName !== LIST_ITEM || child.textContent.trim() === '',
  )
    ? undefined
    : children.length;
}

it('W6-REGEN: the calibration reply renders as one ordered list of five items', async () => {
  const { renderBlock } = await loadRenderer();
  const responses = authoredResponses(CALIBRATION_TOPIC_ID);

  // Response order and wording are authored content and may change. Render
  // every reply and require one to produce exactly one ordered list of five
  // non-empty list items.
  const checklistSizes = responses
    .map((response) =>
      checklistItemCount(renderedElements(renderBlock(response))),
    )
    .filter((size): size is number => size !== undefined);

  expect(checklistSizes).toContain(EXPECTED_ITEMS);
});
