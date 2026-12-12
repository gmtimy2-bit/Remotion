import {Easing} from 'remotion';
import {z} from 'zod';

// Speed curves ("graphs") for the animations, editable in Remotion Studio.
// Each curve is a cubic bezier from (0,0) to (1,1), like in CSS or After
// Effects: x1,y1 shape the start of the move, x2,y2 the end.
//   ease in and out   0.45, 0,    0.2, 1
//   ease in only      0.5,  0,    1,   1   (starts slow, ends fast)
//   ease out only     0,    0,    0.2, 1   (starts fast, ends slow)
//   linear            0,    0,    1,   1
// Only the shape changes here, never the length of an animation.

const point = z.number().min(0).max(1).step(0.01);
const yPoint = z.number().min(-0.5).max(1.5).step(0.01);
const curveSchema = z.object({x1: point, y1: yPoint, x2: point, y2: yPoint});
export type Curve = z.infer<typeof curveSchema>;

const c = (x1: number, y1: number, x2: number, y2: number): Curve => ({x1, y1, x2, y2});

export const DEFAULT_CURVES = {
	/** Camera moves: zooms and pans between parts of a page. */
	camera: c(0.45, 0, 0.2, 1),
	/** The ride down the sidebar while the menu items float in. */
	sidebarRide: c(0.32, 0, 0.75, 0.55),
	/** The mouse cursor gliding to what it clicks. */
	cursor: c(0.5, 0, 0.15, 1),
	/** Logo flying from the centre into the header. */
	logoFly: c(0.65, 0, 0.25, 1),
	/** Things on a page: cards, bars, highlights, fades. */
	content: c(0.45, 0, 0.2, 1),
	/** Document alerts flying into the bell. */
	alertsToBell: c(0.55, 0, 0.85, 0.4),
	/** The login button turning into the lock, the lock and the devices. */
	outro: c(0.45, 0, 0.2, 1),
};
export type CurveName = keyof typeof DEFAULT_CURVES;

export const curvesSchema = z.object(
	Object.fromEntries(Object.keys(DEFAULT_CURVES).map((k) => [k, curveSchema])) as Record<CurveName, typeof curveSchema>,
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
