import { frame } from "./view.ts";
import type { ViewState } from "./app.ts";

type Elements = ReturnType<typeof frame>;

/** Only acknowledged elements are cached; failed draws are safe to retry. */
export function createPresenter(send: (elements: Elements) => Promise<unknown>): (view: ViewState) => Promise<void> {
  let acknowledged: Record<string, string> | undefined;
  return async view => {
    const elements = frame(view.composition, view.screen, view.automatic, view.saveStatus, view.picker, view.clearFailed, view.optionIndex, view.patternPreview, view.patternFailed, view.patternFromPalette, view.recovering);
    const next: Record<string, string> = {};
    const changed: Elements = [];
    for (const element of elements) {
      const signature = JSON.stringify(element);
      next[element.id] = signature;
      if (acknowledged?.[element.id] !== signature) changed.push(element);
    }
    if (changed.length === 0) return;
    // A lost reply can follow a successful device draw. Resend the full next frame
    // so an intervening undo restores every affected element.
    acknowledged = undefined;
    await send(changed);
    acknowledged = next;
  };
}
