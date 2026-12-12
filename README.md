# DispatchMaster launch video (RO)

Remotion project for the DispatchMaster launch video. Only the intro is built so far.

## What is built so far (37.5 s draft with voiceover, 1920×1080, 30 fps)

| Part | File | Length |
|---|---|---|
| 1. The tools used today (Google Maps, Tracknamic, WebEye, Excel, NTT GPS) pile up notifications, then merge | `src/scenes/ToolsMerge.tsx` | 6 s |
| 2. DispatchMaster logo pops up | `src/scenes/LogoPop.tsx` | 0.5 s |
| 3. One take inside the app: home page, sidebar sweep, Status camioane, Operațiuni, Hartă flotă | `src/scenes/AppTour.tsx` | 31 s |

App screens are rebuilt as React components in `src/app/` with invented data only
(names, plates, trip codes, stations, prices, addresses). No real screenshots are used.
Tool logos are clean vector redraws in `src/components/ToolLogos.tsx`.
The map uses Natural Earth country outlines (public domain), in `src/data/europe.ts`.

The voiceover (ElevenLabs take 1, `public/audio/vo/`) is split into its lines in
`src/voiceover.ts`, each placed on its scene. To try take 2, change `VO_FILE` and
the line times there. Scene timings live in `src/brand.ts` and the `T` and `CAMERA`
tables at the top of `src/scenes/AppTour.tsx`.

## Use it

```bash
npm i
npm run dev                          # opens Remotion Studio for live preview
npx remotion render LaunchVideo out/video.mp4
```
