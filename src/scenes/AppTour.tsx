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
import {curve} from '../curves';
import {IncasariCamionPage} from '../app/IncasariCamion';
import {FlotaDocsPage, alertLanding} from '../app/FlotaDocs';
import {LOGIN_BTN, LOGIN_T, LoginPage, MENU_ITEMS, UserMenu, menuItemPt} from '../app/Login';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = curve('camera');

// Scene 3 onwards, one continuous take inside the app, going down the sidebar:
// logo settles into the header → home page (held) → the sidebar floats in
// while the camera rides down it, faster and faster → Status camioane (long
// hold) → Operațiuni › Curse Amazon Relay → Încasări pe camion → Hartă flotă →
// Flotă › Documente → Mentenanță → Performanță → Dashboard (the summary) →
// log out → login page. Every camera move is eased in and out.
// Each step is placed after the one before it, so changing one hold moves
// everything after it along.
const SWEEP = 104; // first sidebar item appears
const SWEEP_LEN = 150; // the ride down the menu
const t0 = {clickStatus: SWEEP + SWEEP_LEN + 36};
const t1 = {...t0, status: t0.clickStatus + 4, clickOps: t0.clickStatus + 4 + 270};
const t2 = {...t1, ops: t1.clickOps + 4, clickInc: t1.clickOps + 4 + 92}; // tab: Încasări pe camion
const t3 = {...t2, inc: t2.clickInc + 4, clickMap: t2.clickInc + 4 + 180};
const t4 = {...t3, map: t3.clickMap + 4, clickFlota: t3.clickMap + 4 + 330};
const t5 = {...t4, flota: t4.clickFlota + 4, clickMaint: t4.clickFlota + 4 + 176}; // Flotă opens on Documente; then sub-tab Mentenanță
const t6 = {...t5, maint: t5.clickMaint + 4, clickPerf: t5.clickMaint + 4 + 150};
const t7 = {...t6, perf: t6.clickPerf + 4, clickDash: t6.clickPerf + 4 + 156};
const t8 = {...t7, dash: t7.clickDash + 4, clickUser: t7.clickDash + 4 + 240}; // user card at the bottom of the sidebar
const t9 = {...t8, clickLogout: t8.clickUser + 26, login: t8.clickUser + 32};
export const T = {logoLand: 24, sweep: SWEEP, sweepLen: SWEEP_LEN, ...t9, end: t9.login + LOGIN_T.end};

const NAV_COUNT = NAV.length + 1; // + SISTEM
// The ride follows the "sidebarRide" curve: item = curve(time).
const ride = curve('sidebarRide');
// Which (fractional) item is appearing at a frame.
const itemAt = (frame: number) => {
	const u = Math.min(1, Math.max(0, (frame - T.sweep) / T.sweepLen));
	return ride(u) * (NAV_COUNT - 1);
};
// When item i appears: the inverse of itemAt, found by bisection.
export const revealAt = (i: number) => {
	let lo = 0;
	let hi = 1;
	for (let k = 0; k < 24; k++) {
		const mid = (lo + hi) / 2;
		if (ride(mid) * (NAV_COUNT - 1) < i) lo = mid;
		else hi = mid;
	}
	return T.sweep + T.sweepLen * hi;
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
const SWEEP_END = T.sweep + T.sweepLen + 6;

const MENU_FOCUS: [number, number, number] = [330, 780, 1.8];
const CAMERA: Key[] = [
	[0, ...ID],
	[60, ...ID],
	[T.sweep - 14, 960, 540, 1.04],
	[T.sweep, SIDEBAR_FX, navY(0), ZOOM_SIDEBAR],
	[SWEEP_END, SIDEBAR_FX, navY(NAV_COUNT - 1), ZOOM_SIDEBAR + 0.25],
	// back up to Status camioane
	[T.clickStatus - 2, 520, 360, 1.7],
	[T.clickStatus + 6, 520, 360, 1.7],
	[T.status + 18, ...ID],
	// Status camioane: look at the status column, then drivers and tachograph
	[T.status + 50, ...ID],
	[T.status + 80, 1180, 420, 1.45],
	[T.status + 130, 1180, 500, 1.45],
	[T.status + 160, 1450, 460, 1.45],
	[T.status + 210, 1450, 560, 1.45],
	[T.status + 240, ...ID],
	// Încasări pe camion: the ranking grows, then the lowest earner and why
	[T.inc + 58, ...ID],
	[T.inc + 88, 1085, 600, 1.15],
	[T.inc + 168, 1085, 600, 1.15],
	[T.clickMap - 6, ...ID],
	[T.map + 200, ...ID],
	[T.map + 235, 760, 560, 1.12],
	[T.map + 320, 760, 560, 1.12],
	[T.clickFlota - 4, ...ID],
	// Flotă › Documente: down the expiry dates, then the alerts
	[T.flota + 14, ...ID],
	[T.flota + 30, 760, 400, 1.35],
	[T.flota + 76, 760, 640, 1.35],
	[T.flota + 104, 1230, 400, 1.4],
	[T.flota + 156, 1230, 400, 1.4],
	[T.clickMaint - 10, ...ID],
	// Flotă › Mentenanță: down the plates, then the upcoming maintenance
	[T.maint + 14, ...ID],
	[T.maint + 30, 560, 420, 1.5],
	[T.maint + 84, 560, 720, 1.5],
	[T.maint + 102, 1100, 440, 1.5],
	[T.clickPerf - 14, 1100, 440, 1.5],
	[T.clickPerf - 6, ...ID],
	// Performanță: frame the KPI boxes and the Încasări și costuri chart
	[T.perf + 12, ...ID],
	[T.perf + 32, 1095, 470, 1.45],
	[T.clickDash - 14, 1095, 470, 1.45],
	[T.clickDash - 2, ...ID],
	// Dashboard: KPI cards, pan down to Venituri zilnice, then Activitate dispeceri
	[T.dash + 16, ...ID],
	[T.dash + 30, 1095, 330, 1.15],
	[T.dash + 88, 1095, 330, 1.15],
	[T.dash + 108, 1095, 560, 1.18],
	[T.dash + 126, 1083, 646, 1.25],
	[T.dash + 176, 1083, 646, 1.25],
	[T.dash + 204, ...ID],
	// log out: slowly closer on the user card and its menu
	[T.clickUser - 8, ...MENU_FOCUS],
	[T.login + 12, ...MENU_FOCUS],
	[T.login + 13, ...ID],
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
// Where the two in-page tabs sit, in app coordinates (checked on stills).
const INC_TAB: [number, number] = [1192, 132];
const MAINT_TAB: [number, number] = [612, 152];

const CURSOR_RUNS: {keys: {t: number; at: Pt; click?: boolean}[]; out: number}[] = [
	{keys: [{t: T.clickStatus - 30, at: fixed(560, 560)}, {t: T.clickStatus, at: navPt(NAV_INDEX.status), click: true}], out: T.clickStatus + 20},
	{keys: [{t: T.clickOps - 30, at: fixed(900, 760)}, {t: T.clickOps, at: navPt(NAV_INDEX.operatiuni), click: true}], out: T.clickOps + 22},
	{keys: [{t: T.clickInc - 30, at: fixed(980, 520)}, {t: T.clickInc, at: fixed(INC_TAB[0], INC_TAB[1]), click: true}], out: T.clickInc + 22},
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
	{keys: [{t: T.clickMaint - 28, at: fixed(900, 520)}, {t: T.clickMaint, at: fixed(MAINT_TAB[0], MAINT_TAB[1]), click: true}], out: T.clickMaint + 22},
	{keys: [{t: T.clickPerf - 28, at: fixed(820, 760)}, {t: T.clickPerf, at: navPt(NAV_INDEX.performanta), click: true}], out: T.clickPerf + 22},
	{keys: [{t: T.clickDash - 28, at: fixed(760, 560)}, {t: T.clickDash, at: navPt(NAV_INDEX.dashboard), click: true}], out: T.clickDash + 22},
	{
		keys: [
			{t: T.clickUser - 34, at: fixed(620, 700)},
			{t: T.clickUser, at: fixed(140, 1032), click: true},
			{t: T.clickLogout, at: fixed(...menuItemPt(MENU_ITEMS.length - 1)), click: true},
		],
		out: T.clickLogout + 8,
	},
	{keys: [{t: T.login + LOGIN_T.press - 26, at: fixed(1560, 900)}, {t: T.login + LOGIN_T.press, at: fixed(LOGIN_BTN.x + LOGIN_BTN.w / 2 + 40, LOGIN_BTN.y + 34), click: true}], out: T.login + LOGIN_T.press + 6},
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
		const e = interpolate(frame, [k[i].t, k[i + 1].t], [0, 1], {...clamp, easing: curve('cursor')});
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

// Pages in order; `click` is when its nav item (or tab) gets clicked.
const PAGES = [
	{click: T.clickStatus, start: T.status, nav: NAV_INDEX.status, title: 'Status camioane', Page: StatusTablePage},
	{click: T.clickOps, start: T.ops, nav: NAV_INDEX.operatiuni, title: 'Operațiuni', Page: OperatiuniPage},
	{click: T.clickInc, start: T.inc, nav: NAV_INDEX.operatiuni, title: 'Operațiuni', Page: IncasariCamionPage},
	{click: T.clickMap, start: T.map, nav: NAV_INDEX.harta, title: 'Hartă flotă', Page: FleetMapPage},
	{click: T.clickFlota, start: T.flota, nav: NAV_INDEX.flota, title: 'Flotă', Page: FlotaDocsPage},
	{click: T.clickMaint, start: T.maint, nav: NAV_INDEX.flota, title: 'Flotă', Page: FlotaMaintPage},
	{click: T.clickPerf, start: T.perf, nav: NAV_INDEX.performanta, title: 'Performanță', Page: PerformantaPage},
	{click: T.clickDash, start: T.dash, nav: NAV_INDEX.dashboard, title: 'Dashboard', Page: DashboardPage},
];
// A nav item stays lit from its click until a different item is clicked.
const NAV_WINDOWS = PAGES.reduce<{nav: number; on: number; off: number}[]>((acc, p) => {
	const last = acc[acc.length - 1];
	if (last && last.nav === p.nav) return acc;
	if (last) last.off = p.click;
	acc.push({nav: p.nav, on: p.click, off: T.end + 10});
	return acc;
}, []);

export const AppTour: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	// Logo flight from screen centre to the header.
	const fly = interpolate(frame, [5, T.logoLand], [0, 1], {...clamp, easing: curve('logoFly')});
	const logoScale = interpolate(fly, [0, 1], [1, LOGO_HEADER / LOGO_BIG]);
	const logoLeft = interpolate(fly, [0, 1], [960 - LOGO_GROUP_WIDTH / 2, HEADER_LOGO_LEFT]);
	const logoTop = interpolate(fly, [0, 1], [540 - LOGO_BIG / 2, (TOPBAR_H - LOGO_HEADER) / 2]);

	const bounds = [...PAGES.map((p) => p.start), T.end + 10];
	const active = (i: number) => {
		if (i === NAV_INDEX.acasa) {
			return interpolate(frame, [T.clickStatus - 2, T.clickStatus + 2], [1, 0], clamp);
		}
		const w = NAV_WINDOWS.find((x) => x.nav === i && frame >= x.on - 3 && frame <= x.off + 3);
		if (!w) return 0;
		return Math.min(interpolate(frame, [w.on - 2, w.on + 2], [0, 1], clamp), interpolate(frame, [w.off - 2, w.off + 2], [1, 0], clamp));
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
					bellCount={3 + [1, 2, 3, 4].filter((k) => frame >= T.flota + alertLanding(k)).length}
					bellBump={Math.max(0, ...[0, 1, 2, 3, 4].map((k) => interpolate(frame - T.flota - alertLanding(k), [0, 4, 14], [0, 1, 0], clamp)))}
					contentOverflow={frame >= T.flota && frame < T.clickMaint ? 'visible' : 'hidden'}
				>
					<Sequence from={14} durationInFrames={T.status + 8 - 14} layout="absolute-fill">
						<AbsoluteFill style={{background: C.bg}}>
							<HomePage />
						</AbsoluteFill>
					</Sequence>
					{PAGES.map((p, k) => (
						<Sequence key={p.start} from={p.start} durationInFrames={bounds[k + 1] + 8 - p.start} layout="absolute-fill">
							<AbsoluteFill style={{background: C.bg, opacity: interpolate(frame, [p.start, p.start + 6], [0, 1], clamp)}}>
								<p.Page />
							</AbsoluteFill>
						</Sequence>
					))}
				</AppShell>
				<UserMenu
					open={interpolate(frame, [T.clickUser + 1, T.clickUser + 10], [0, 1], {...clamp, easing: ease})}
					hover={interpolate(frame, [T.clickLogout - 12, T.clickLogout - 4], [0, 1], {...clamp, easing: ease})}
				/>

			</AbsoluteFill>

			<Sequence from={T.login} layout="absolute-fill">
				<LoginPage />
			</Sequence>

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
