import React from 'react';
import {AbsoluteFill, Easing, interpolate, interpolateColors, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LOGO_BIG, fontFamily} from '../brand';
import {ExcelMark, GoogleMapsMark, NttGpsMark, TracknamicMark, WebEyeMark} from '../components/ToolLogos';

// Scene 1 (6 s): the tools a dispatcher juggles today float in a ring,
// their notifications pile up faster and faster, then they all pull into
// one tile in the centre, which scene 2 turns into the DispatchMaster logo.
const TOOLS = [
	{name: 'Google Maps', Mark: GoogleMapsMark, angle: -92, dark: false, start: 2, rate: 1.09},
	{name: 'Tracknamic', Mark: TracknamicMark, angle: -22, dark: true, start: 4, rate: 1.1},
	{name: 'WebEye', Mark: WebEyeMark, angle: 42, dark: false, start: 1, rate: 1.085},
	{name: 'Excel', Mark: ExcelMark, angle: 120, dark: false, start: 6, rate: 1.1},
	{name: 'NTT GPS', Mark: NttGpsMark, angle: 192, dark: false, start: 3, rate: 1.095},
];

const CX = 960;
const CY = 540;
const RX = 480;
const RY = 300;
const TILE = 160;
const MERGE_START = 150;
const MERGE_END = 174;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Notification count for a tool at a frame: climbs faster and faster.
const countAt = (frame: number, start: number, rate: number, i: number) => {
	const t = frame - 14 - i * 3;
	if (t < 0) return 0;
	return Math.floor(start * Math.pow(rate, t * 0.42));
};

export const ToolsMerge: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const merge = interpolate(frame, [MERGE_START, MERGE_END], [0, 1], {...clamp, easing: Easing.bezier(0.7, 0, 0.3, 1)});
	// Shaking grows as the notifications pile up.
	const stress = interpolate(frame, [18, MERGE_START], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});

	const merged = spring({frame: frame - (MERGE_END - 4), fps, config: {damping: 12, stiffness: 180}});
	const flash = interpolate(frame, [MERGE_END - 2, MERGE_END + 2, MERGE_END + 14], [0, 1, 0], clamp);

	return (
		<AbsoluteFill
			style={{
				fontFamily,
				background: interpolateColors(frame, [MERGE_START, MERGE_END + 8], [C.night, C.teal]),
			}}
		>
			<AbsoluteFill
				style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(64,171,153,0.16), rgba(0,0,0,0) 60%)'}}
			/>
			{/* red glow that builds with the chaos */}
			<AbsoluteFill
				style={{
					background: 'radial-gradient(ellipse at 50% 50%, rgba(220,38,38,0.18), rgba(0,0,0,0) 65%)',
					opacity: stress * (1 - merge),
				}}
			/>

			{TOOLS.map((t, i) => {
				const a = (t.angle * Math.PI) / 180;
				const appear = spring({frame: frame - i * 4, fps, config: {damping: 13, stiffness: 160}});
				const shakeX = (random(`sx-${i}-${frame}`) - 0.5) * 18 * stress * (1 - merge);
				const shakeY = (random(`sy-${i}-${frame}`) - 0.5) * 18 * stress * (1 - merge);
				const bob = Math.sin(frame / 9 + i * 1.7) * 10 * (1 - merge);
				const x = CX + Math.cos(a) * RX * (1 - merge) + shakeX;
				const y = CY + Math.sin(a) * RY * (1 - merge) + bob + shakeY;
				const scale = appear * (1 - 0.45 * merge);
				const fade = interpolate(merge, [0.65, 1], [1, 0], clamp);

				const n = countAt(frame, t.start, t.rate, i);
				const prev = countAt(frame - 2, t.start, t.rate, i);
				const bump = n !== prev ? 1.18 : 1;
				const label = n > 99 ? '99+' : String(n);

				// "+N" toasts that pop out more and more often
				const toasts = [];
				for (let k = 0; k < 30; k++) {
					// gaps between toasts shrink as k grows
					const born = 20 + i * 3 + Math.round(122 * (1 - Math.pow(1 - k / 30, 2)) + random(`tb-${i}-${k}`) * 4);
					const age = frame - born;
					if (age < 0 || age > 20 || born > MERGE_START) continue;
					toasts.push(
						<div
							key={k}
							style={{
								position: 'absolute',
								left: TILE / 2 + ((k % 4) - 1.5) * 46 + (random(`tx-${i}-${k}`) - 0.5) * 14 - 30,
								zIndex: 3,
								top: -34 - age * 3,
								width: 60,
								textAlign: 'center',
								color: '#FFB4B4',
								fontWeight: 800,
								fontSize: 24,
								opacity: interpolate(age, [0, 4, 14, 20], [0, 1, 1, 0]),
							}}
						>
							+{1 + Math.floor(random(`tn-${i}-${k}`) * 9)}
						</div>,
					);
				}

				return (
					<div
						key={t.name}
						style={{
							position: 'absolute',
							left: x - TILE / 2,
							top: y - TILE / 2,
							width: TILE,
							height: TILE,
							scale: String(scale),
							rotate: `${(random(`r-${i}-${frame}`) - 0.5) * 6 * stress * (1 - merge) + merge * (i % 2 ? 90 : -90)}deg`,
							opacity: fade,
						}}
					>
						<div
							style={{
								width: TILE,
								height: TILE,
								borderRadius: 38,
								background: t.dark ? '#2A2F3F' : '#FFFFFF',
								boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
							}}
						>
							<t.Mark size={110} />
						</div>
						{n > 0 ? (
							<div
								style={{
									position: 'absolute',
									top: -16,
									right: -22,
									minWidth: 50,
									height: 50,
									padding: '0 12px',
									borderRadius: 25,
									background: C.red,
									color: '#fff',
									fontWeight: 800,
									fontSize: 25,
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									border: `4px solid ${C.night}`,
									scale: String(bump * (1 - merge)),
								}}
							>
								{label}
							</div>
						) : null}
						<div
							style={{
								position: 'absolute',
								top: TILE + 18,
								left: -100,
								width: TILE + 200,
								textAlign: 'center',
								color: '#FFFFFF',
								fontSize: 34,
								fontWeight: 700,
								opacity: interpolate(merge, [0, 0.35], [1, 0], clamp),
							}}
						>
							{t.name}
						</div>
						{toasts}
					</div>
				);
			})}

			{/* The merged tile: the empty logo square that scene 2 turns into the logo. */}
			<div
				style={{
					position: 'absolute',
					left: CX - LOGO_BIG / 2,
					top: CY - LOGO_BIG / 2,
					width: LOGO_BIG,
					height: LOGO_BIG,
					borderRadius: LOGO_BIG * 0.26,
					background: C.tealMark,
					border: '2px solid rgba(255,255,255,0.10)',
					scale: String(merged),
					boxShadow: `0 0 ${80 * flash}px rgba(242,165,22,${0.6 * flash})`,
				}}
			/>
		</AbsoluteFill>
	);
};
