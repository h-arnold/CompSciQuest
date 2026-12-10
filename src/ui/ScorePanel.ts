// Aggregate state panel (application-and-ui.md §7.2). It reads GameViewData
// only: it never recomputes a score, resolves an alias or decides a game rule.
import type { Game } from '../application/Game';
import type {
  AreaProgressView,
  GameViewData,
  SpecTopicView,
} from '../application/GameViewData';
import { appendLine } from './appendLine';

function appendField(
  parent: HTMLElement,
  label: string,
  value: string,
): HTMLElement {
  const line = document.createElement('div');
  const name = document.createElement('strong');
  name.textContent = `${label}:`;
  line.append(name, document.createTextNode(` ${value}`));
  parent.append(line);
  return line;
}

function renderTopic(parent: HTMLElement, topic: SpecTopicView): void {
  appendLine(parent, `${topic.title}: ${topic.label ?? topic.status}`);
}

function renderArea(
  parent: HTMLElement,
  area: AreaProgressView,
  roomName: string | undefined,
): void {
  appendField(parent, 'Area', area.areaName);
  if (roomName !== undefined) {
    appendField(parent, 'Room', roomName);
  }
  appendField(
    parent,
    'Rooms visited',
    `${area.visitedRoomCount} / ${area.roomCount}`,
  );
  for (const topic of area.topics) {
    renderTopic(parent, topic);
  }
}

export class ScorePanel {
  private readonly game: Game;
  private readonly details: HTMLElement;
  readonly element: HTMLElement;

  constructor(game: Game) {
    this.game = game;
    this.element = document.createElement('div');
    this.element.className = 'score-panel';
    this.details = document.createElement('div');
    this.details.className = 'score-panel-details';
    this.element.append(this.details);
  }

  refresh(): void {
    const data: GameViewData = this.game.getViewData();
    this.details.textContent = '';
    appendField(this.details, 'Total score', String(data.score));
    appendField(this.details, 'Lives', String(data.lives));
    const currentArea = data.areas.find(
      (area) =>
        area.worldId === data.position.worldId &&
        area.areaId === data.position.areaId,
    );
    if (currentArea !== undefined) {
      appendField(
        this.details,
        'Area score',
        `${currentArea.earnedScore} / ${currentArea.maxScore}`,
      );
      renderArea(this.details, currentArea, data.roomName);
    }
    const ducksTotal = data.ducksTotal ?? 0;
    if (ducksTotal > 0) {
      appendField(
        this.details,
        'Ducks collected',
        `${data.ducksCollected ?? 0} / ${ducksTotal}`,
      );
    }
  }
}
