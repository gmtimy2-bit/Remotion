import React from 'react';
import {AbsoluteFill, Easing, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Crosshair, Eye, MapPin, Radar, Sheet} from 'lucide-react';
import {C, LOGO_BIG, fontFamily} from '../brand';

// Scene 1 (3 s): five separate tools float in a ring, get linked,
// then pull together into one tile in the centre.
// Tool names are plain text on generic icons, never the real logos.
const TOOLS = [
	{name: 'Google Maps', Icon: MapPin, color: '#3B82F6', angle: -92, badge: 3},
	{name: 'Trackmamic', Icon: Radar, color: '#8B5CF6', angle: -22, badge: 7},
	{name: 'Webeye', Icon: Eye, color: '#E0525A', angle: 42, badge: 2},
	{name: 'Excel', Icon: Sheet, color: '#22A06B', angle: 120, badge: 12},
	{name: 'NTI GPS', Icon: Crosshair, color: '#0EA5E9', angle: 192, badge: 5},
];

const CX = 960;
const CY = 540;
const RX = 470;
const RY = 300;
const TILE = 150;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const ToolsMerge: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	// 0 = ring, 1 = merged in the centre.
	const merge = interpolate(frame, [50, 76], [0, 1], {...clamp, easing: Easing.bezier(0.7, 0, 0.3, 1)});

	const positions = TOOLS.map((t, i) => {
		const a = (t.angle * Math.PI) / 180;
		const bob = Math.sin(frame / 9 + i * 1.7) * 10 * (1 - merge);
		return {
			x: CX + Math.cos(a) * RX * (1 - merge),
			y: CY + Math.sin(a) * RY * (1 - merge) + bob,
		};
	});

	// Link line around the ring, drawn between frames 16 and 40.
	const ring = [...positions, positions[0]];
	let perimeter = 0;
	for (let i = 1; i < ring.length; i++) {
		perimeter += Math.hypot(ring[i].x - ring[i - 1].x, ring[i].y - ring[i - 1].y);
	}
	const drawn = interpolate(frame, [16, 40], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const lineOpacity = interpolate(frame, [56, 70], [1, 0], clamp);

	const merged = spring({frame: frame - 70, fps, config: {damping: 12, stiffness: 180}});
	const flash = interpolate(frame, [72, 76, 90], [0, 1, 0], clamp);

	return (
		<AbsoluteFill
			style={{
				fontFamily,
				background: interpolateColors(frame, [55, 85], [C.night, C.teal]),
			}}
		>
			<AbsoluteFill
				style={{
					background: 'radial-gradient(ellipse at 50% 48%, rgba(64,171,153,0.16), rgba(0,0,0,0) 60%)',
				}}
			/>

			<svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
				<polyline
					points={ring.map((p) => `${p.x},${p.y}`).join(' ')}
					fill="none"
					stroke={C.amber}
					strokeWidth={4}
					strokeLinejoin="round"
					strokeDasharray={`${perimeter * drawn} ${perimeter}`}
					opacity={lineOpacity * 0.9}
				/>
			</svg>

			{TOOLS.map((t, i) => {
				const appear = spring({frame: frame - i * 4, fps, config: {damping: 13, stiffness: 160}});
				const p = positions[i];
				const scale = appear * (1 - 0.45 * merge);
				const fade = interpolate(merge, [0.65, 1], [1, 0], clamp);
				const badgePop = spring({frame: frame - 24 - i * 4, fps, config: {damping: 10, stiffness: 220}});
				const wobble = Math.sin(frame / 6 + i) * 3 * (1 - merge);
				return (
					<div
						key={t.name}
						style={{
							position: 'absolute',
							left: p.x - TILE / 2,
							top: p.y - TILE / 2,
							width: TILE,
							height: TILE,
							scale: String(scale),
							rotate: `${wobble + merge * (i % 2 ? 90 : -90)}deg`,
							opacity: fade,
						}}
					>
						<div
							style={{
								width: TILE,
								height: TILE,
								borderRadius: 36,
								background: '#FFFFFF',
								boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
							}}
						>
							<div
								style={{
									width: 92,
									height: 92,
									borderRadius: 26,
									background: `${t.color}1F`,
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
								}}
							>
								<t.Icon size={56} color={t.color} strokeWidth={2.2} />
							</div>
						</div>
						<div
							style={{
								position: 'absolute',
								top: -14,
								right: -14,
								minWidth: 44,
								height: 44,
								padding: '0 10px',
								borderRadius: 22,
								background: C.red,
								color: '#fff',
								fontWeight: 800,
								fontSize: 24,
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'center',
								border: `4px solid ${C.night}`,
								scale: String(badgePop * (1 - merge)),
							}}
						>
							{t.badge}
						</div>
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
					</div>
				);
			})}

			{/* The merged tile: the empty logo square that scene 2 turns into the logo. */}
			<div
				style={{
					position: 'absolute',
					left: CX - LOGO_BIG / 2,
					top: 540 - LOGO_BIG / 2,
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
