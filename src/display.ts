import { frame } from "./view.ts";
import type { ViewState } from "./app.ts";

type Elements = ReturnType<typeof frame>;

/** Only acknowledged elements are cached; failed draws are safe to retry. */
export function createPresenter(send: (elements: Elements) => Promise<unknown>): (view: ViewState) => Promise<void> {
  let acknowledged: Record<string, string> | undefined;
  return async view => {
    const elements = frame(view.composition, view.screen, view.automatic, view.saveStatus);
    const next: Record<string, string> = {};
    const changed: Elements = [];
    for (const element of elements) {
      const signature = JSON.stringify(element);
      next[element.id] = signature;
      if (acknowledged?.[element.id] !== signature) changed.push(element);
    }
    if (changed.length === 0) return;
    // The device may apply this draw even if the reply is lost. Until it
    // acknowledges, the next frame must also restore any edits the user undoes.
    acknowledged = undefined;
    await send(changed);
    acknowledged = next;
  };
}
