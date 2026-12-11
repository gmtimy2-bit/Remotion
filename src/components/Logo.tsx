import React from 'react';
import {C, fontFamily} from '../brand';

// The "arrow" mark from the app header: a road in perspective (white
// chevron) with an amber dashed centre line, inside a rounded square.
export const LogoMark: React.FC<{size: number; draw?: number; glow?: number}> = ({
	size,
	draw = 1,
	glow = 0,
}) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 100 100"
		style={{
			display: 'block',
			flexShrink: 0,
			filter: glow > 0 ? `drop-shadow(0 0 ${30 * glow}px rgba(242,165,22,${0.55 * glow}))` : undefined,
		}}
	>
		<rect x="1.5" y="1.5" width="97" height="97" rx="26" fill={C.tealMark} stroke="rgba(255,255,255,0.10)" strokeWidth="1.5" />
		<path
			d="M29 65 L50 36 L71 65"
			fill="none"
			stroke="#FFFFFF"
			strokeWidth="6"
			strokeLinecap="round"
			strokeLinejoin="round"
			pathLength={1}
			strokeDasharray="1 1"
			strokeDashoffset={1 - draw}
		/>
		<line
			x1="50"
			y1="45"
			x2="50"
			y2={45 + 22 * draw}
			stroke={C.amber}
			strokeWidth="4.5"
			strokeDasharray="4.5 3.5"
		/>
	</svg>
);

export const Wordmark: React.FC<{fontSize: number}> = ({fontSize}) => (
	<div
		style={{
			fontFamily,
			fontWeight: 800,
			fontSize,
			letterSpacing: '-0.025em',
			lineHeight: 1,
			whiteSpace: 'nowrap',
		}}
	>
		<span style={{color: '#FFFFFF'}}>Dispatch</span>
		<span style={{color: C.amber}}>Master</span>
	</div>
);

export const LogoLockup: React.FC<{
	size: number;
	draw?: number;
	wordmarkProgress?: number;
	glow?: number;
}> = ({size, draw = 1, wordmarkProgress = 1, glow = 0}) => (
	<div style={{display: 'flex', alignItems: 'center', gap: size * 0.2}}>
		<LogoMark size={size} draw={draw} glow={glow} />
		<div
			style={{
				opacity: wordmarkProgress,
				translate: `${(1 - wordmarkProgress) * -size * 0.35}px 0px`,
				clipPath: `inset(0 ${(1 - wordmarkProgress) * 100}% 0 0)`,
			}}
		>
			<Wordmark fontSize={size * 0.6} />
		</div>
	</div>
);
