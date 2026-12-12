import {Easing} from 'remotion';
import {z} from 'zod';
import saved from './curves.json';

// Speed curves ("graphs") for the animations, editable in Remotion Studio.
// Each curve is a cubic bezier from (0,0) to (1,1), like in CSS or After
// Effects: x1,y1 shape the start of the move, x2,y2 the end.
//   ease in and out   0.45, 0,    0.2, 1
//   ease in only      0.5,  0,    1,   1   (starts slow, ends fast)
//   ease out only     0,    0,    0.2, 1   (starts fast, ends slow)
//   linear            0,    0,    1,   1
// Only the shape changes here, never the length of an animation.

const point = z.number().min(0).max(1).step(0.01);
const yPoint = z.number().min(-0.3).max(1.3).step(0.01);
const curveSchema = z.object({x1: point, y1: yPoint, x2: point, y2: yPoint});
export type Curve = z.infer<typeof curveSchema>;

// The values live in src/curves.json, so the drag editor (`npm run curves`)
// can save them and the Studio reloads straight away.
export const CURVE_NAMES = ['camera', 'sidebarRide', 'cursor', 'logoFly', 'content', 'alertsToBell', 'outro'] as const;
export type CurveName = (typeof CURVE_NAMES)[number];
//   camera        zooms and pans inside the app, and the map zoom
//   sidebarRide   the ride down the sidebar while the menu floats in
//   cursor        the mouse cursor gliding to what it clicks
//   logoFly       the logo flying from the centre into the header
//   content       cards, bars, highlights and fades on the pages
//   alertsToBell  the document alerts flying into the bell
//   outro         the login button turning into the lock, and the devices
export const DEFAULT_CURVES = saved as Record<CurveName, Curve>;

export const curvesSchema = z.object(
	Object.fromEntries(CURVE_NAMES.map((k) => [k, curveSchema])) as Record<CurveName, typeof curveSchema>,
);

export const videoSchema = z.object({
	/** Show the graphs of every curve on top of the video while editing. */
	showCurves: z.boolean(),
	/** Voiceover on or off. Off while the visuals are being finished. */
	withAudio: z.boolean(),
	curves: curvesSchema,
});
export type VideoProps = z.infer<typeof videoSchema>;

export const DEFAULT_PROPS: VideoProps = {showCurves: false, withAudio: false, curves: DEFAULT_CURVES};

// The composition sets the current curves at the top of every frame, before
// any scene renders, so every helper below reads the values from the Studio.
let current: Record<CurveName, Curve> = DEFAULT_CURVES;
export const setCurves = (curves: Partial<Record<CurveName, Curve>> | undefined) => {
	current = {...DEFAULT_CURVES, ...curves};
};
export const getCurves = () => current;

const cache = new Map<string, (t: number) => number>();
const fn = (k: Curve) => {
	const key = `${k.x1},${k.y1},${k.x2},${k.y2}`;
	let f = cache.get(key);
	if (!f) {
		f = Easing.bezier(k.x1, k.y1, k.x2, k.y2);
		cache.set(key, f);
	}
	return f;
};

/** An easing function that always follows the current value of a curve. */
export const curve = (name: CurveName) => (t: number) => fn(current[name])(t);
