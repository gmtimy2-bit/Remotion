import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, HEADER_LOGO_LEFT, LOGO_BIG, LOGO_GROUP_WIDTH, LOGO_HEADER, TOPBAR_H} from '../brand';
import {LogoLockup} from '../components/Logo';
import {AppShell, NAV, NAV_INDEX, navY} from '../app/AppShell';
import {HomePage, OperatiuniPage} from '../app/pages';
import {StatusTablePage} from '../app/StatusTable';
import {FleetMapPage} from '../app/FleetMap';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.45, 0, 0.2, 1);

// Scene 3 onwards, one continuous take inside the app:
// logo settles into the header → home page (held) → the sidebar floats in
// while the camera rides down it, faster and faster → back up to
// Status camioane (long hold) → Operațiuni → Hartă flotă.
export const T = {
	logoLand: 24,
	sweep: 104, // first sidebar item appears
	sweepLen: 86,
	clickStatus: 226,
	status: 230,
	clickOps: 500,
	ops: 504,
	clickMap: 596,
	map: 600,
};

const NAV_COUNT = NAV.length + 1; // + SISTEM
// Accelerating reveal: the gaps between items shrink going down.
export const revealAt = (i: number) => T.sweep + T.sweepLen * (1 - Math.pow(1 - i / (NAV_COUNT - 1), 1.7));

const SIDEBAR_FX = 330; // camera focus x while riding the sidebar
const ZOOM_SIDEBAR = 2.3;

type Key = [number, number, number, number]; // frame, focus x, focus y, scale
const ID: [number, number, number] = [960, 540, 1];

const CAMERA: Key[] = [
	[0, ...ID],
	[60, ...ID],
	[T.sweep - 14, 960, 540, 1.04],
	[T.sweep, SIDEBAR_FX, navY(0), ZOOM_SIDEBAR],
	...[3, 6, 9, 12].map((i): Key => [revealAt(i), SIDEBAR_FX, navY(i), ZOOM_SIDEBAR + 0.25 * (i / (NAV_COUNT - 1))]),
	[revealAt(NAV_COUNT - 1) + 6, SIDEBAR_FX, navY(NAV_COUNT - 1), ZOOM_SIDEBAR + 0.25],
	[T.clickStatus - 2, 520, navY(NAV_INDEX.status) + 120, 1.7],
	[T.clickStatus + 6, 520, navY(NAV_INDEX.status) + 120, 1.7],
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
	[T.map + 330, 760, 560, 1.12],
];

const cameraAt = (frame: number) => {
	const t = CAMERA.map((k) => k[0]);
	const v = (i: 1 | 2 | 3) => interpolate(frame, t, CAMERA.map((k) => k[i]), {...clamp, easing: ease});
	return {fx: v(1), fy: v(2), s: v(3)};
};

const PAGES = [
	{start: T.status, nav: NAV_INDEX.status, title: 'Status camioane', Page: StatusTablePage},
	{start: T.ops, nav: NAV_INDEX.operatiuni, title: 'Operațiuni', Page: OperatiuniPage},
	{start: T.map, nav: NAV_INDEX.harta, title: 'Hartă flotă', Page: FleetMapPage},
];
const CLICKS = [
	{at: T.clickStatus, nav: NAV_INDEX.status},
	{at: T.clickOps, nav: NAV_INDEX.operatiuni},
	{at: T.clickMap, nav: NAV_INDEX.harta},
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
			return interpolate(frame, [T.clickStatus - 2, T.clickStatus + 2], [1, 0], clamp);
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
					<Sequence from={14} durationInFrames={T.status + 8 - 14} layout="absolute-fill">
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

				{/* click ripples on the sidebar */}
				{CLICKS.map((c) => {
					const t = interpolate(frame, [c.at - 2, c.at + 12], [0, 1], clamp);
					if (t <= 0 || t >= 1) return null;
					return (
						<div
							key={c.at}
							style={{
								position: 'absolute',
								left: 150 - 30,
								top: navY(c.nav) - 30,
								width: 60,
								height: 60,
								borderRadius: 30,
								border: `3px solid ${C.amber}`,
								scale: String(0.4 + t * 1.4),
								opacity: 1 - t,
							}}
						/>
					);
				})}
			</AbsoluteFill>

			{frame < T.logoLand ? (
				<div style={{position: 'absolute', left: logoLeft, top: logoTop, scale: String(logoScale), transformOrigin: '0 0'}}>
					<LogoLockup size={LOGO_BIG} glow={0.2 * (1 - fly)} />
				</div>
			) : null}
		</AbsoluteFill>
	);
};
