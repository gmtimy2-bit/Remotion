import React from 'react';
import {interpolate, random, useCurrentFrame} from 'remotion';
import {curve} from '../curves';
import {C} from '../brand';

// Shared bits for the report-style pages. All motion is eased in and out.

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** Follows the "content" speed curve from the Studio. */
export const easeInOut = curve('content');

/** 0 → 1 → 0 bump used to "pop out" and highlight an element. */
export const useHighlight = (start: number, dur = 20) => {
	const frame = useCurrentFrame();
	return interpolate(frame, [start, start + 7, start + dur - 7, start + dur], [0, 1, 1, 0], {...clamp, easing: easeInOut});
};

/** Eased 0 → 1 over [start, start + dur]. */
export const useProgress = (start: number, dur: number) => {
	const frame = useCurrentFrame();
	return interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: easeInOut});
};

export const highlightStyle = (h: number): React.CSSProperties => ({
	scale: String(1 + 0.06 * h),
	boxShadow: `0 0 0 ${4 * h}px rgba(242,165,22,${0.9 * h}), 0 ${18 * h}px ${40 * h}px rgba(15,27,45,${0.18 * h})`,
	zIndex: h > 0.01 ? 2 : 1,
	position: 'relative',
});

export const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties; dark?: boolean}> = ({children, style, dark}) => (
	<div
		style={{
			background: dark ? C.tealPanel : C.card,
			color: dark ? '#fff' : C.text,
			borderRadius: 16,
			border: `1px solid ${dark ? C.tealPanel : C.border}`,
			...style,
		}}
	>
		{children}
	</div>
);

/** Deterministic wiggly series. */
export const series = (seed: string, n: number, base: number, amp: number, trend = 0) =>
	Array.from({length: n}, (_, i) => base + trend * i + (random(`${seed}-${i}`) - 0.5) * 2 * amp + Math.sin(i / 3 + random(seed) * 6) * amp * 0.4);

/** Sparkline / line chart that draws itself on. */
export const Line: React.FC<{
	data: number[];
	w: number;
	h: number;
	color: string;
	draw: number;
	fill?: string;
	dashed?: boolean;
	width?: number;
	min?: number;
	max?: number;
}> = ({data, w, h, color, draw, fill, dashed, width = 2.5, min, max}) => {
	const lo = min ?? Math.min(...data);
	const hi = max ?? Math.max(...data);
	const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - ((v - lo) / (hi - lo || 1)) * h] as const);
	const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
	return (
		<svg width={w} height={h} style={{display: 'block', overflow: 'visible'}}>
			{fill ? (
				<path d={`${d}L${w} ${h}L0 ${h}Z`} fill={fill} style={{clipPath: `inset(0 ${(1 - draw) * 100}% 0 0)`}} />
			) : null}
			<path
				d={d}
				fill="none"
				stroke={color}
				strokeWidth={width}
				strokeLinejoin="round"
				strokeDasharray={dashed ? '5 4' : undefined}
				style={{clipPath: `inset(-10px ${(1 - draw) * 100}% -10px -10px)`}}
			/>
		</svg>
	);
};

export const Delta: React.FC<{v: string; up?: boolean; bad?: boolean}> = ({v, up = true, bad}) => (
	<span
		style={{
			background: bad ? '#FDE8E8' : '#DCFCE7',
			color: bad ? C.red : C.green,
			fontWeight: 700,
			fontSize: 13,
			borderRadius: 6,
			padding: '2px 7px',
		}}
	>
		{up ? '↗' : '↘'} {v}
	</span>
);

export const PlateChip: React.FC<{plate: string; size?: number}> = ({plate, size = 14}) => (
	<span
		style={{
			display: 'inline-flex',
			alignItems: 'center',
			border: '1.5px solid #1E2632',
			borderRadius: 5,
			overflow: 'hidden',
			fontWeight: 800,
			fontSize: size,
			fontFamily: 'ui-monospace, Menlo, monospace',
			background: '#fff',
		}}
	>
		<span style={{background: '#1D4ED8', color: '#fff', fontSize: size * 0.6, padding: '3px 3px', alignSelf: 'stretch', display: 'flex', alignItems: 'center'}}>
			RO
		</span>
		<span style={{padding: '1px 6px', letterSpacing: '0.02em'}}>{plate}</span>
	</span>
);
