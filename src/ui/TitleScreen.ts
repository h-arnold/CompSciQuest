// Title overlay (application-and-ui.md §2, §7.1). Continue is enabled only for
// a boot-time valid save; the overlay is dismissed by GameWindow after the first
// published batch, not by the click itself.
export interface TitleCopy {
  readonly objective: string;
  readonly controls: string;
}

// Code-owned orientation copy rendered by the title overlay.
export const DEFAULT_TITLE_COPY: TitleCopy = {
  objective: `Another Computer Science lesson. You sit down. Your AI tutor says hello, because it always says hello. At the front of the room, your teacher slurps his coffee and scrolls through Reddit with the peaceful expression of a man who has outsourced his job.

Then he looks at the shelf behind his desk. It is empty. No rubber ducks. No resin ducks. No wooden ducks on their little wheels. Not even the one in wellies that nobody was allowed to touch.

"Which of you," the teacher says, "stole my collection?"

You put up your hand and answer. It is the wrong answer. You know that before you finish it.

The classroom folds along its grid lines. The whiteboard becomes a wall of humming cable. Your AI tutor is still smiling.

Ready to find a way out?`,
  controls:
    'Use plain commands: look, examine, take and a direction such as east. Talk to someone and choose what to say, or type help for the full list.',
};

export class TitleScreen {
  readonly element: HTMLElement;

  constructor(
    canContinue: boolean,
    onContinue: () => void,
    onNewGame: () => void,
    copy: TitleCopy = DEFAULT_TITLE_COPY,
  ) {
    this.element = document.createElement('div');
    this.element.className = 'title-overlay';
    this.element.setAttribute('role', 'dialog');
    this.element.setAttribute('aria-modal', 'true');

    const heading = document.createElement('h1');
    heading.id = 'title-overlay-heading';
    heading.textContent = 'CompSciQuest';
    this.element.setAttribute('aria-labelledby', heading.id);
    this.element.append(heading);

    const objective = document.createElement('p');
    objective.className = 'title-objective';
    objective.textContent = copy.objective;

    const controls = document.createElement('p');
    controls.className = 'title-controls';
    controls.textContent = copy.controls;

    this.element.append(objective, controls);

    const continueButton = document.createElement('button');
    continueButton.textContent = 'Continue';
    continueButton.disabled = !canContinue;
    continueButton.addEventListener('click', onContinue);

    const newGameButton = document.createElement('button');
    newGameButton.textContent = 'New Game';
    newGameButton.addEventListener('click', onNewGame);

    this.element.append(continueButton, newGameButton);
  }
}
