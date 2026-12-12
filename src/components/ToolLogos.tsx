import React from 'react';

// Clean vector redraws of the tools shown in the opening, based on the
// logos Timi sent. Marks only; the names are set as text under each tile.

export const GoogleMapsMark: React.FC<{size: number}> = ({size}) => {
	const pin = 'M50 4C26 4 8 22 8 46C8 72 36 90 50 132C64 90 92 72 92 46C92 22 74 4 50 4Z';
	return (
		<svg width={size} height={size} viewBox="-12 0 124 136">
			<defs>
				<clipPath id="gm-pin">
					<path d={pin} />
				</clipPath>
			</defs>
			<g clipPath="url(#gm-pin)">
				<rect x="-20" y="-20" width="140" height="180" fill="#34A853" />
				<polygon points="50,46 14,-10 -10,-10 -10,62" fill="#EA4335" />
				<polygon points="50,46 -10,62 -10,163 58,77" fill="#FBBC04" />
				<polygon points="50,46 14,-10 110,-10 110,11.6 58,77" fill="#4285F4" />
			</g>
			<circle cx="50" cy="46" r="15" fill="#FFFFFF" />
		</svg>
	);
};

export const ExcelMark: React.FC<{size: number}> = ({size}) => (
	<svg width={size} height={size} viewBox="0 0 100 100">
		<rect x="30" y="10" width="62" height="80" rx="6" fill="#185C37" />
		<rect x="30" y="10" width="62" height="20" rx="6" fill="#21A366" />
		<rect x="30" y="24" width="62" height="22" fill="#107C41" />
		<rect x="61" y="10" width="31" height="20" rx="6" fill="#33C481" />
		<rect x="61" y="24" width="31" height="22" fill="#21A366" />
		<rect x="61" y="46" width="31" height="22" fill="#107C41" />
		<rect x="6" y="28" width="46" height="46" rx="7" fill="#107C41" />
		<path d="M18 39 L40 63 M40 39 L18 63" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
	</svg>
);

export const WebEyeMark: React.FC<{size: number}> = ({size}) => (
	<svg width={size} height={size} viewBox="0 0 100 100">
		<rect x="22" y="30" width="16" height="56" rx="3" fill="#EF6C0F" transform="rotate(14 30 58)" />
		<rect x="50" y="12" width="16" height="64" rx="3" fill="#EF6C0F" transform="rotate(14 58 44)" />
	</svg>
);

export const TracknamicMark: React.FC<{size: number}> = ({size}) => {
	const Y = '#FFD200';
	const ring = (cx: number, cy: number, gapAngle: number) => {
		// a "C" opening towards the hexagon
		const r = 15;
		const a0 = ((gapAngle + 40) * Math.PI) / 180;
		const a1 = ((gapAngle - 40) * Math.PI) / 180;
		return (
			<path
				d={`M${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A${r} ${r} 0 1 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}`}
				stroke={Y}
				strokeWidth="11"
				fill="none"
			/>
		);
	};
	return (
		<svg width={size} height={size} viewBox="0 0 100 100">
			<line x1="47" y1="50" x2="26" y2="24" stroke={Y} strokeWidth="5" />
			<line x1="47" y1="50" x2="26" y2="76" stroke={Y} strokeWidth="5" />
			<line x1="47" y1="50" x2="80" y2="50" stroke={Y} strokeWidth="5" />
			<polygon points="34,50 41,37 55,37 62,50 55,63 41,63" fill={Y} />
			{ring(24, 21, 50)}
			{ring(24, 79, -50)}
			{ring(82, 50, 180)}
		</svg>
	);
};

export const NttGpsMark: React.FC<{size: number}> = ({size}) => (
	<svg width={size} height={size} viewBox="0 0 100 100">
		<rect x="10" y="10" width="80" height="80" rx="18" fill="#1F2430" />
		<path d="M32 72 V30 L68 72 V30" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
	</svg>
);
