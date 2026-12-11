import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LOGO_BIG, LOGO_GROUP_WIDTH} from '../brand';
import {LogoLockup} from '../components/Logo';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Scene 2 (0.5 s): the merged tile pops into the DispatchMaster logo.
export const LogoPop: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const pop = spring({frame, fps, config: {damping: 9, stiffness: 260}, from: 0.82, to: 1});
	const ring = interpolate(frame, [0, 12], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

	return (
		<AbsoluteFill style={{background: C.teal}}>
			<AbsoluteFill
				style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(64,171,153,0.18), rgba(0,0,0,0) 55%)'}}
			/>
			{/* expanding ring burst */}
			<div
				style={{
					position: 'absolute',
					left: 960 - 160,
					top: 540 - 160,
					width: 320,
					height: 320,
					borderRadius: 999,
					border: `6px solid ${C.amber}`,
					scale: String(0.5 + ring * 2.4),
					opacity: 0.7 * (1 - ring),
				}}
			/>
			<div
				style={{
					position: 'absolute',
					top: 540 - LOGO_BIG / 2,
					left: interpolate(frame, [3, 13], [960 - LOGO_BIG / 2, 960 - LOGO_GROUP_WIDTH / 2], {
						...clamp,
						easing: Easing.bezier(0.2, 0.9, 0.3, 1),
					}),
				}}
			>
				<div style={{scale: String(pop), transformOrigin: `${LOGO_BIG / 2}px ${LOGO_BIG / 2}px`}}>
					<LogoLockup
						size={LOGO_BIG}
						draw={interpolate(frame, [0, 8], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)})}
						wordmarkProgress={interpolate(frame, [4, 14], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)})}
						glow={interpolate(frame, [0, 15], [1, 0.2], clamp)}
					/>
				</div>
			</div>
		</AbsoluteFill>
	);
};
