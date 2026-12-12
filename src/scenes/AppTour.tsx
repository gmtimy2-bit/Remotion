import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, HEADER_LOGO_LEFT, LOGO_BIG, LOGO_GROUP_WIDTH, LOGO_HEADER, TOPBAR_H} from '../brand';
import {LogoLockup} from '../components/Logo';
import {AppShell, NAV, NAV_INDEX, navY} from '../app/AppShell';
import {HomePage, OperatiuniPage} from '../app/pages';
import {StatusTablePage} from '../app/StatusTable';
import {DashboardPage} from '../app/Dashboard';
import {FlotaMaintPage} from '../app/FlotaMaint';
import {PerformantaPage} from '../app/Performanta';
import {FleetMapPage, MAP_T, ROUTE, mapPointAt} from '../app/FleetMap';
import {Cursor} from '../components/Cursor';
import {SIDEBAR_W} from '../brand';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.45, 0, 0.2, 1);

// Scene 3 onwards, one continuous take inside the app, going down the sidebar:
// logo settles into the header → home page (held) → the sidebar floats in
// while the camera rides down it, faster and faster → Dashboard → Status
// camioane (long hold) → Operațiuni → Hartă flotă → Flotă › Mentenanță →
// Performanță. Every camera move is eased in and out.
export const T = {
	logoLand: 24,
	sweep: 104, // first sidebar item appears
	sweepLen: 86,
	clickDash: 226,
	dash: 230,
	clickStatus: 426,
	status: 430,
	clickOps: 700,
	ops: 704,
	clickMap: 796,
	map: 800,
	clickFlota: 1130,
	flota: 1134,
	clickPerf: 1320,
	perf: 1324,
};

const NAV_COUNT = NAV.length + 1; // + SISTEM
// Accelerating reveal: the gaps between items shrink going down.
export const revealAt = (i: number) => T.sweep + T.sweepLen * (1 - Math.pow(1 - i / (NAV_COUNT - 1), 1.7));
// Inverse of revealAt: which (fractional) item is appearing at a frame.
const itemAt = (frame: number) => {
	const u = Math.min(1, Math.max(0, (frame - T.sweep) / T.sweepLen));
	return (1 - Math.pow(1 - u, 1 / 1.7)) * (NAV_COUNT - 1);
};
const navYf = (x: number) => {
	const i = Math.min(NAV_COUNT - 2, Math.floor(x));
	return navY(i) + (navY(i + 1) - navY(i)) * (x - i);
};

// While riding the sidebar the item being animated sits in the centre of the screen.
const SIDEBAR_FX = 150;
const ZOOM_SIDEBAR = 2.3;

type Key = [number, number, number, number]; // frame, focus x, focus y, scale
const ID: [number, number, number] = [960, 540, 1];
const SWEEP_END = revealAt(NAV_COUNT - 1) + 6;

const CAMERA: Key[] = [
	[0, ...ID],
	[60, ...ID],
	[T.sweep - 14, 960, 540, 1.04],
	[T.sweep, SIDEBAR_FX, navY(0), ZOOM_SIDEBAR],
	[SWEEP_END, SIDEBAR_FX, navY(NAV_COUNT - 1), ZOOM_SIDEBAR + 0.25],
	// back up to Dashboard
	[T.clickDash - 2, 520, 330, 1.7],
	[T.clickDash + 6, 520, 330, 1.7],
	[T.dash + 16, ...ID],
	// Dashboard: KPI cards, pan down to Venituri zilnice, then Activitate dispeceri
	[T.dash + 30, 1095, 330, 1.15],
	[T.dash + 88, 1095, 330, 1.15],
	[T.dash + 108, 1095, 560, 1.18],
	[T.dash + 126, 1083, 646, 1.25],
	[T.dash + 176, 1083, 646, 1.25],
	[T.clickStatus - 6, ...ID],
	[T.status + 18, ...ID],
	// Status camioane: look at the status column, then drivers and tachograph
	[T.status + 50, ...ID],
	[T.status + 80, 1180, 420, 1.45],
	[T.status + 130, 1180, 500, 1.45],
	[T.status + 160, 1450, 460, 1.45],
	[T.status + 210, 1450, 560, 1.45],
	[T.status + 240, ...ID],
	[T.map + 200, ...ID],
	[T.map + 235, 760, 560, 1.12],
	[T.map + 320, 760, 560, 1.12],
	[T.clickFlota - 4, ...ID],
	// Flotă › Mentenanță: down the plates, then the upcoming maintenance
	[T.flota + 14, ...ID],
	[T.flota + 30, 560, 420, 1.5],
	[T.flota + 84, 560, 720, 1.5],
	[T.flota + 102, 1100, 440, 1.5],
	[T.flota + 126, 1100, 440, 1.5],
	[T.flota + 166, 1100, 720, 1.5],
	[T.clickPerf - 6, ...ID],
	// Performanță: frame the KPI boxes and the Încasări și costuri chart
	[T.perf + 12, ...ID],
	[T.perf + 32, 1095, 470, 1.45],
	[T.perf + 200, 1095, 470, 1.45],
];

const cameraAt = (frame: number) => {
	const t = CAMERA.map((k) => k[0]);
	const v = (i: 1 | 2 | 3) => interpolate(frame, t, CAMERA.map((k) => k[i]), {...clamp, easing: ease});
	if (frame > T.sweep && frame < SWEEP_END) {
		// one continuous, accelerating ride down the menu
		const x = itemAt(frame);
		const settle = interpolate(frame, [SWEEP_END - 6, SWEEP_END], [0, 1], {...clamp, easing: ease});
		const fy = navYf(x) * (1 - settle) + navY(NAV_COUNT - 1) * settle;
		return {fx: SIDEBAR_FX, fy, s: ZOOM_SIDEBAR + 0.25 * (x / (NAV_COUNT - 1))};
	}
	return {fx: v(1), fy: v(2), s: v(3)};
};

// ---- Cursor: only where something gets clicked --------------------------
// A target is a point in app coordinates (before the camera), possibly moving.
type Pt = (frame: number) => [number, number];
const navPt = (i: number): Pt => () => [118, navY(i)];
const fixed = (x: number, y: number): Pt => () => [x, y];
const mapPt = (lon: number, lat: number): Pt => (f) => {
	const [x, y] = mapPointAt(f - T.map, lon, lat);
	return [SIDEBAR_W + x, TOPBAR_H + y];
};
const A = ROUTE[0];
const B = ROUTE[ROUTE.length - 1];

// Each run: the cursor fades in, glides between targets and clicks on arrival.
const CURSOR_RUNS: {keys: {t: number; at: Pt; click?: boolean}[]; out: number}[] = [
	{keys: [{t: T.clickDash - 30, at: fixed(560, 520)}, {t: T.clickDash, at: navPt(NAV_INDEX.dashboard), click: true}], out: T.clickDash + 20},
	{keys: [{t: T.clickStatus - 30, at: fixed(900, 640)}, {t: T.clickStatus, at: navPt(NAV_INDEX.status), click: true}], out: T.clickStatus + 22},
	{keys: [{t: T.clickOps - 30, at: fixed(900, 760)}, {t: T.clickOps, at: navPt(NAV_INDEX.operatiuni), click: true}], out: T.clickOps + 22},
	{keys: [{t: T.clickMap - 28, at: fixed(760, 700)}, {t: T.clickMap, at: navPt(NAV_INDEX.harta), click: true}], out: T.clickMap + 22},
	{
		keys: [
			{t: T.map + MAP_T.clickA - 26, at: fixed(1200, 820)},
			{t: T.map + MAP_T.clickA, at: mapPt(A[0], A[1]), click: true},
			{t: T.map + MAP_T.clickB, at: mapPt(B[0], B[1]), click: true},
		],
		out: T.map + MAP_T.clickB + 24,
	},
	{keys: [{t: T.clickFlota - 28, at: fixed(820, 760)}, {t: T.clickFlota, at: navPt(NAV_INDEX.flota), click: true}], out: T.clickFlota + 22},
	{keys: [{t: T.clickPerf - 28, at: fixed(820, 760)}, {t: T.clickPerf, at: navPt(NAV_INDEX.performanta), click: true}], out: T.clickPerf + 22},
];

const cursorAt = (frame: number, cam: {fx: number; fy: number; s: number}) => {
	const run = CURSOR_RUNS.find((r) => frame >= r.keys[0].t - 6 && frame <= r.out + 8);
	if (!run) return null;
	const k = run.keys;
	let p: [number, number];
	if (frame <= k[0].t) p = k[0].at(frame);
	else if (frame >= k[k.length - 1].t) p = k[k.length - 1].at(frame);
	else {
		const i = k.findIndex((key, j) => frame >= key.t && frame < k[j + 1].t);
		const e = interpolate(frame, [k[i].t, k[i + 1].t], [0, 1], {...clamp, easing: Easing.bezier(0.5, 0, 0.15, 1)});
		const a = k[i].at(frame);
		const b = k[i + 1].at(frame);
		p = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
	}
	const clicks = k.filter((key) => key.click).map((key) => key.t);
	const press = Math.max(0, ...clicks.map((c) => interpolate(frame, [c - 3, c, c + 4], [0, 1, 0], clamp)));
	const ripple = Math.max(0, ...clicks.map((c) => (frame >= c && frame <= c + 14 ? (frame - c) / 14 : 0)));
	return {
		x: (p[0] - cam.fx) * cam.s + 960,
		y: (p[1] - cam.fy) * cam.s + 540,
		opacity: Math.min(interpolate(frame, [k[0].t - 6, k[0].t], [0, 1], clamp), interpolate(frame, [run.out, run.out + 8], [1, 0], clamp)),
		press,
		ripple,
	};
};

const PAGES = [
	{start: T.dash, nav: NAV_INDEX.dashboard, title: 'Dashboard', Page: DashboardPage},
	{start: T.status, nav: NAV_INDEX.status, title: 'Status camioane', Page: StatusTablePage},
	{start: T.ops, nav: NAV_INDEX.operatiuni, title: 'Operațiuni', Page: OperatiuniPage},
	{start: T.map, nav: NAV_INDEX.harta, title: 'Hartă flotă', Page: FleetMapPage},
	{start: T.flota, nav: NAV_INDEX.flota, title: 'Flotă', Page: FlotaMaintPage},
	{start: T.perf, nav: NAV_INDEX.performanta, title: 'Performanță', Page: PerformantaPage},
];
const CLICKS = [
	{at: T.clickDash, nav: NAV_INDEX.dashboard},
	{at: T.clickStatus, nav: NAV_INDEX.status},
	{at: T.clickOps, nav: NAV_INDEX.operatiuni},
	{at: T.clickMap, nav: NAV_INDEX.harta},
	{at: T.clickFlota, nav: NAV_INDEX.flota},
	{at: T.clickPerf, nav: NAV_INDEX.performanta},
];

export const AppTour: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();

	// Logo flight from screen centre to the header.
	const fly = interpolate(frame, [5, T.logoLand], [0, 1], {...clamp, easing: Easing.bezier(0.65, 0, 0.25, 1)});
	const logoScale = interpolate(fly, [0, 1], [1, LOGO_HEADER / LOGO_BIG]);
	const logoLeft = interpolate(fly, [0, 1], [960 - LOGO_GROUP_WIDTH / 2, HEADER_LOGO_LEFT]);
	const logoTop = interpolate(fly, [0, 1], [540 - LOGO_BIG / 2, (TOPBAR_H - LOGO_HEADER) / 2]);

	const bounds = [...PAGES.map((p) => p.start), durationInFrames + 10];
	const active = (i: number) => {
		if (i === NAV_INDEX.acasa) {
			return interpolate(frame, [T.clickDash - 2, T.clickDash + 2], [1, 0], clamp);
		}
		const k = PAGES.findIndex((p) => p.nav === i);
		if (k === -1) return 0;
		const on = CLICKS[k].at;
		const off = k + 1 < CLICKS.length ? CLICKS[k + 1].at : durationInFrames + 10;
		return Math.min(interpolate(frame, [on - 2, on + 2], [0, 1], clamp), interpolate(frame, [off - 2, off + 2], [1, 0], clamp));
	};
	const reveal = (i: number) => spring({frame: frame - revealAt(i), fps, config: {damping: 14, stiffness: 170}});

	const current = [...PAGES].reverse().find((p) => frame >= p.start - 1);
	const title = current ? current.title : 'Acasă';
	const cam = cameraAt(frame);

	return (
		<AbsoluteFill style={{background: C.teal}}>
			<AbsoluteFill
				style={{
					transformOrigin: '0 0',
					translate: `${960 - cam.fx * cam.s}px ${540 - cam.fy * cam.s}px`,
					scale: String(cam.s),
				}}
			>
				<AppShell
					title={title}
					active={active}
					reveal={reveal}
					chromeOpacity={interpolate(frame, [16, 30], [0, 1], clamp)}
					showHeaderLogo={frame >= T.logoLand}
					contentOpacity={interpolate(frame, [16, 26], [0, 1], clamp)}
					contentShift={interpolate(frame, [12, 30], [140, 0], {...clamp, easing: Easing.out(Easing.cubic)})}
				>
					<Sequence from={14} durationInFrames={T.dash + 8 - 14} layout="absolute-fill">
						<AbsoluteFill style={{background: C.bg}}>
							<HomePage />
						</AbsoluteFill>
					</Sequence>
					{PAGES.map((p, k) => (
						<Sequence key={p.title} from={p.start} durationInFrames={bounds[k + 1] + 8 - p.start} layout="absolute-fill">
							<AbsoluteFill style={{background: C.bg, opacity: interpolate(frame, [p.start, p.start + 6], [0, 1], clamp)}}>
								<p.Page />
							</AbsoluteFill>
						</Sequence>
					))}
				</AppShell>

			</AbsoluteFill>

			{(() => {
				const c = cursorAt(frame, cam);
				return c ? <Cursor {...c} /> : null;
			})()}

			{frame < T.logoLand ? (
				<div style={{position: 'absolute', left: logoLeft, top: logoTop, scale: String(logoScale), transformOrigin: '0 0'}}>
					<LogoLockup size={LOGO_BIG} glow={0.2 * (1 - fly)} />
				</div>
			) : null}
		</AbsoluteFill>
	);
};
