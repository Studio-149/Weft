import { device } from "@shared/device";
import manifest from "./appmeta/manifest.json";
import { runWeft } from "./app.ts";
import { createDrawingStorage } from "./storage.ts";
import { createPresenter } from "./display.ts";

/** Platform bindings stay here; the actual lifecycle is exercised by focused tests. */
function main(sound: boolean): void {
  const present = createPresenter(elements => device.DisplayDraw({ application_name: manifest.id, priority: 50, elements }));
  const storage = createDrawingStorage(localStorage);
  runWeft({
    ...storage,
    draw: present,
    readSound: () => sound,
    play: cue => device.AudioPlay({ application_name: manifest.id, path: `sounds/${cue}.snd` }),
    onInput: handler => listen("input", handler),
    later: (callback, milliseconds) => setTimeout(callback, milliseconds),
    cancel: timer => clearTimeout(timer),
    now: () => Date.now(),
    report: message => console.error(`Weft: ${message}`),
  });
}

void device.AppsSettingsGet({ app_id: manifest.id }, { timeout: 700 }).then(
  settings => main(settings.values?.drawing_sound === true),
  () => main(false),
);
