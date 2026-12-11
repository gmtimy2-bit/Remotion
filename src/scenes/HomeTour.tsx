import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, HEADER_LOGO_LEFT, LOGO_BIG, LOGO_GROUP_WIDTH, LOGO_HEADER, TOPBAR_H} from '../brand';
import {LogoLockup} from '../components/Logo';
import {AppShell, NAV, NAV_INDEX} from '../app/AppShell';
import {HartaPage, HomePage, OperatiuniPage, PerformantaPage, StatusPage} from '../app/pages';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.45, 0, 0.2, 1);

// Scene 3 (5.5 s): logo settles into the header, the home page appears,
// the sidebar floats in, then the camera zooms into four subpages.
const TOUR = [
	{start: 48, nav: NAV_INDEX.status, title: 'Status camioane', Page: StatusPage},
	{start: 78, nav: NAV_INDEX.operatiuni, title: 'Operațiuni', Page: OperatiuniPage},
	{start: 108, nav: NAV_INDEX.harta, title: 'Hartă flotă', Page: HartaPage},
	{start: 138, nav: NAV_INDEX.performanta, title: 'Performanță', Page: PerformantaPage},
];
const LOGO_LAND = 24;

export const HomeTour: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps, durationInFrames} = useVideoConfig();

	// Logo flight from screen centre to the header.
	const fly = interpolate(frame, [5, LOGO_LAND], [0, 1], {...clamp, easing: Easing.bezier(0.65, 0, 0.25, 1)});
	const headerScale = LOGO_HEADER / LOGO_BIG;
	const logoScale = interpolate(fly, [0, 1], [1, headerScale]);
	const logoLeft = interpolate(fly, [0, 1], [960 - LOGO_GROUP_WIDTH / 2, HEADER_LOGO_LEFT]);
	const logoTop = interpolate(fly, [0, 1], [540 - LOGO_BIG / 2, (TOPBAR_H - LOGO_HEADER) / 2]);

	const starts = TOUR.map((t) => t.start);
	const bounds = [...starts, durationInFrames + 10];

	const active = (i: number) => {
		if (i === NAV_INDEX.acasa) {
			return interpolate(frame, [starts[0] - 4, starts[0] + 2], [1, 0], clamp);
		}
		const k = TOUR.findIndex((t) => t.nav === i);
		if (k === -1) return 0;
		return Math.min(
			interpolate(frame, [bounds[k] - 4, bounds[k] + 2], [0, 1], clamp),
			interpolate(frame, [bounds[k + 1] - 4, bounds[k + 1] + 2], [1, 0], clamp),
		);
	};
	const reveal = (i: number) => spring({frame: frame - 12 - i * 1.6, fps, config: {damping: 15, stiffness: 150}});

	const current = [...TOUR].reverse().find((t) => frame >= t.start - 1);
	const title = current ? current.title : 'Acasă';

	// Camera: pull back slightly as each page changes, then push in.
	const camT = [0, 48, 51, 64, 76, 81, 94, 106, 111, 124, 136, 141, 154, 165];
	const camS = [1, 1, 1.04, 1.17, 1.2, 1.06, 1.17, 1.2, 1.06, 1.17, 1.2, 1.06, 1.17, 1.2];

	return (
		<AbsoluteFill style={{background: C.teal}}>
			<AbsoluteFill
				style={{
					scale: String(interpolate(frame, camT, camS, {...clamp, easing: ease})),
					transformOrigin: '120px 140px',
				}}
			>
				<AppShell
					title={title}
					active={active}
					reveal={reveal}
					chromeOpacity={interpolate(frame, [16, 30], [0, 1], clamp)}
					showHeaderLogo={frame >= LOGO_LAND}
					contentOpacity={interpolate(frame, [16, 26], [0, 1], clamp)}
					contentShift={interpolate(frame, [12, 30], [140, 0], {...clamp, easing: Easing.out(Easing.cubic)})}
				>
					<Sequence from={14} durationInFrames={starts[0] + 8 - 14} layout="absolute-fill">
						<AbsoluteFill style={{background: C.bg}}>
							<HomePage />
						</AbsoluteFill>
					</Sequence>
					{TOUR.map((t, k) => (
						<Sequence key={t.title} from={t.start} durationInFrames={bounds[k + 1] + 8 - t.start} layout="absolute-fill">
							<AbsoluteFill
								style={{
									background: C.bg,
									opacity: interpolate(frame, [t.start, t.start + 5], [0, 1], clamp),
								}}
							>
								<t.Page />
							</AbsoluteFill>
						</Sequence>
					))}
				</AppShell>
			</AbsoluteFill>

			{frame < LOGO_LAND ? (
				<div style={{position: 'absolute', left: logoLeft, top: logoTop, scale: String(logoScale), transformOrigin: '0 0'}}>
					<LogoLockup size={LOGO_BIG} glow={0.2 * (1 - fly)} />
				</div>
			) : null}
		</AbsoluteFill>
	);
};

export const NAV_COUNT = NAV.length;
