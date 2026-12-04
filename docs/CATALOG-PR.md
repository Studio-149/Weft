# Weft

Turn the BUSY Bar wheel to weave a ribbon of light, one column per detent. Reverse to undo, press OK to change the next thread, and switch palettes to recolour the same piece. Automatic weaving stops at the edge. A saved piece reopens paused. Weft works offline.

This is Studio 149's first catalog submission of Weft, in **Art**. The release uses the default 128 KiB heap. The front display carries the artwork. The rear shows the palette, thread, progress and controls. The [validation record](https://github.com/Studio-149/Weft/blob/main/docs/VALIDATION.md) links to native captures and test results. Testing used the official emulator with stock firmware 1.5.1 and API 27.16.0.

# Author checklist

- [ ] I've read the [terms for authors](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md) and my app follows them
- [ ] I'm the author of the app or have write access to its repository
- [x] The app builds with `busy-cli build`, and its lock file is committed
- [x] The manifest follows the Catalog manifest format
- [x] I've described the buttons in `controls`, or my app does not use them
- [x] I've tested the app on a BUSY Bar running the latest release firmware or using the official [BUSY Bar Emulator](https://github.com/busy-app/busybar-emulator)
- [x] All screenshots were captured from a BUSY Bar or the official [BUSY Bar Emulator](https://github.com/busy-app/busybar-emulator)
- [ ] (optional) My app takes part in the BUSY JS Apps Contest, and I accept the [contest rules](https://go.busy.app/terms-of-js-apps-contest)

# AI usage

**Fully AI-generated.** Under Studio 149's direction, AI wrote the app-specific code, tests and documentation and created the original weave artwork and launcher icons. The code tracks a reversible 72-column composition, renders the threads, handles the physical controls and saves the piece locally. The starter and bundled libraries are credited in the source and package. The five catalog screenshots are captures of the running app in the official emulator.
