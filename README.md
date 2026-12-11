# DispatchMaster launch video (RO)

Remotion project for the DispatchMaster launch video. Only the intro is built so far.

## Intro (9 s, 1920×1080, 30 fps)

| Scene | File | Length |
|---|---|---|
| 1. Separate tools (Google Maps, Trackmamic, Webeye, Excel, NTI GPS) merge into one app | `src/scenes/ToolsMerge.tsx` | 3 s |
| 2. DispatchMaster "arrow" logo pops up | `src/scenes/LogoPop.tsx` | 0.5 s |
| 3. Logo moves into the header, home page and sidebar float in, camera zooms into Status camioane, Operațiuni, Hartă flotă and Performanță | `src/scenes/HomeTour.tsx` | 5.5 s |

The app screens are rebuilt as React components in `src/app/` with invented
data only (names, plates, trip codes, amounts). No real screenshots are used.
Third-party tools are shown as plain text on generic icons, not their logos.

Brand colours, font (Plus Jakarta Sans) and scene timings live in `src/brand.ts`.

## Use it

```bash
npm i
npm run dev                          # opens Remotion Studio for live preview
npx remotion render Intro out/intro.mp4
```
