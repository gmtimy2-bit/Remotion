import React from 'react';
import {fontFamily} from '../brand';
import {CurveName, DEFAULT_CURVES, getCurves} from '../curves';

const LABELS: Record<CurveName, string> = {
	camera: 'Camera (zoom și panoramare)',
	sidebarRide: 'Coborârea pe meniul lateral',
	cursor: 'Cursorul',
	logoFly: 'Logo în antet',
	content: 'Elementele din pagini',
	alertsToBell: 'Alertele spre clopoțel',
	outro: 'Lacătul și finalul',
};

/** Graphs of every speed curve: x is time, y is how far the move has got. */
export const CurvesOverlay: React.FC = () => {
	const curves = getCurves();
	const S = 150;
	return (
		<div
			style={{
				position: 'absolute',
				right: 20,
				top: 20,
				display: 'grid',
				gridTemplateColumns: 'repeat(4, 190px)',
				gap: 10,
				padding: 14,
				background: 'rgba(6,19,23,0.97)',
				borderRadius: 16,
				fontFamily,
				color: '#fff',
			}}
		>
			{(Object.keys(DEFAULT_CURVES) as CurveName[]).map((name) => {
				const k = curves[name];
				const P = (x: number, y: number) => `${20 + x * S} ${10 + (1 - y) * S}`;
				return (
					<div key={name}>
						<div style={{fontSize: 13, fontWeight: 700, height: 34}}>{LABELS[name]}</div>
						<svg width={190} height={S + 30}>
							<rect x={20} y={10} width={S} height={S} fill="none" stroke="rgba(255,255,255,0.25)" />
							<path d={`M${P(0, 0)} L${P(1, 1)}`} stroke="rgba(255,255,255,0.15)" strokeDasharray="4 4" />
							<path d={`M${P(0, 0)} L${P(k.x1, k.y1)}`} stroke="#F2A516" strokeWidth={1.5} />
							<path d={`M${P(1, 1)} L${P(k.x2, k.y2)}`} stroke="#F2A516" strokeWidth={1.5} />
							<path d={`M${P(0, 0)} C${P(k.x1, k.y1)} ${P(k.x2, k.y2)} ${P(1, 1)}`} fill="none" stroke="#40AB99" strokeWidth={3} />
							<circle cx={20 + k.x1 * S} cy={10 + (1 - k.y1) * S} r={5} fill="#F2A516" />
							<circle cx={20 + k.x2 * S} cy={10 + (1 - k.y2) * S} r={5} fill="#F2A516" />
							<text x={20} y={S + 26} fill="rgba(255,255,255,0.7)" fontSize={11}>
								{`${k.x1}, ${k.y1}, ${k.x2}, ${k.y2}`}
							</text>
						</svg>
					</div>
				);
			})}
		</div>
	);
};
