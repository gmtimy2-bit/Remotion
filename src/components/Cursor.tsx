import React from 'react';
import {C} from '../brand';

// Mouse pointer with a press effect and a click ripple, drawn in screen space.
export const Cursor: React.FC<{x: number; y: number; opacity: number; press: number; ripple: number}> = ({x, y, opacity, press, ripple}) => (
	<div style={{position: 'absolute', left: x, top: y, opacity, pointerEvents: 'none'}}>
		{ripple > 0 && ripple < 1 ? (
			<div
				style={{
					position: 'absolute',
					left: -32,
					top: -32,
					width: 64,
					height: 64,
					borderRadius: 32,
					border: `4px solid ${C.amber}`,
					background: 'rgba(242,165,22,0.18)',
					scale: String(0.3 + ripple * 1.3),
					opacity: 1 - ripple,
				}}
			/>
		) : null}
		<svg
			width={40}
			height={48}
			viewBox="0 0 20 24"
			style={{position: 'absolute', left: -4, top: -2, scale: String(1 - 0.15 * press), transformOrigin: '4px 2px', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.35))'}}
		>
			<path d="M2 1 L2 19 L6.5 14.8 L9.6 21.6 L12.6 20.3 L9.6 13.6 L15.6 13.4 Z" fill="#FFFFFF" stroke="#111827" strokeWidth="1.4" strokeLinejoin="round" />
		</svg>
	</div>
);
