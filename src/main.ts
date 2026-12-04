import { device } from "@shared/device";
import manifest from "./appmeta/manifest.json";
import { runWeft } from "./app.ts";
import { createPresenter } from "./display.ts";

const SAVE_KEY = "composition-v1";
const SOUND_KEY = "sound-v1";

/** Platform bindings stay here; the actual lifecycle is exercised by focused tests. */
function main(): void {
  const present = createPresenter(elements => device.DisplayDraw({ application_name: manifest.id, priority: 50, elements }));
  runWeft({
    read: () => localStorage.getItem(SAVE_KEY),
    write: value => localStorage.setItem(SAVE_KEY, value),
    draw: present,
    readSound: () => localStorage.getItem(SOUND_KEY) === "on",
    writeSound: enabled => localStorage.setItem(SOUND_KEY, enabled ? "on" : "off"),
    play: cue => device.AudioPlay({ application_name: manifest.id, path: `sounds/${cue}.snd` }),
    onInput: handler => listen("input", handler),
    later: (callback, milliseconds) => setTimeout(callback, milliseconds),
    cancel: timer => clearTimeout(timer),
    now: () => Date.now(),
    report: message => console.error(`Weft: ${message}`),
  });
}

main();
