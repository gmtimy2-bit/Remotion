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

## Speed curves

**Drag editor:** with the Studio running, open a second terminal and run
`npm run curves` (`npm.cmd run curves` in PowerShell). It opens
http://localhost:3010, where you drag the orange handles of each curve. Every
change saves into `src/curves.json` and the Studio reloads by itself.


Every kind of animation follows a speed curve you can change without touching
the code. Open the Studio (`npx remotion studio`, or `npx.cmd remotion studio`
in PowerShell), pick **LaunchVideo**, and open the **Props** panel on the right:

- `showCurves`: tick it to draw the graph of every curve on top of the video.
- `withAudio`: the voiceover on or off (off while the visuals are being finished).
- `curves`: one curve per animation group, each with four numbers `x1, y1, x2, y2`
  (a cubic bezier, as in CSS or After Effects). Only the shape of the motion
  changes, never its length.

| Curve | What it moves |
| --- | --- |
| camera | zooms and pans inside the app, and the map zoom |
| sidebarRide | the ride down the sidebar while the menu floats in |
| cursor | the mouse cursor gliding to what it clicks |
| logoFly | the logo flying into the header |
| content | cards, bars, highlights and fades on the pages |
| alertsToBell | the document alerts flying into the bell |
| outro | the login button turning into the lock, and the devices |

Handy shapes: ease in and out `0.45, 0, 0.2, 1` · ease in only `0.5, 0, 1, 1` ·
ease out only `0, 0, 0.2, 1` · linear `0, 0, 1, 1`. Press **Save** in the props
panel to write your values back into `src/Root.tsx` (`DEFAULT_PROPS` in `src/curves.ts` holds the starting values).
