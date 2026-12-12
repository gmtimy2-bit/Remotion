import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Calendar, TrendingDown, Truck, Wallet, Wrench, Route as RouteIcon} from 'lucide-react';
import {C} from '../brand';
import {OPS_PAGE_W, OpsTabs} from './pages';
import {PlateChip, clamp, easeInOut, useProgress} from './ui';

// Operațiuni › Încasări pe camion: how much each truck earned this week, and
// which one earned the least. Built before Timi's screenshot arrived, so the
// layout is a best guess in the app's style. All data invented.

export const INC_T = {
	bars: 10, // first bar starts growing; each next one 3 frames later
	avg: 52, // fleet average line
	low: 78, // lowest truck turns red
	callout: 96, // why it earns less: it spends more time in service
};

const ROWS: {plate: string; driver: string; trips: number; km: number; eur: number}[] = [
	{plate: 'B 247 DMO', driver: 'Mihai Stan', trips: 9, km: 4310, eur: 11840},
	{plate: 'B 216 DMO', driver: 'Ionuț Barbu', trips: 8, km: 4120, eur: 11215},
	{plate: 'B 225 DMO', driver: 'Sorin Dinu', trips: 8, km: 4050, eur: 10960},
	{plate: 'B 238 DMO', driver: 'Florin Vlad', trips: 8, km: 3890, eur: 10430},
	{plate: 'B 163 DMO', driver: 'Adrian Neagu', trips: 7, km: 3760, eur: 9980},
	{plate: 'B 189 DMO', driver: 'Cătălin Roman', trips: 7, km: 3650, eur: 9610},
	{plate: 'B 171 DMO', driver: 'Lucian Mihai', trips: 7, km: 3480, eur: 9205},
	{plate: 'B 204 DMO', driver: 'Marius Toma', trips: 6, km: 3390, eur: 8870},
	{plate: 'B 156 DMO', driver: 'Dan Popa', trips: 6, km: 3190, eur: 8340},
	{plate: 'B 124 DMO', driver: 'Vlad Ene', trips: 6, km: 3020, eur: 7915},
	{plate: 'B 137 DMO', driver: 'Paul Chiriac', trips: 5, km: 2810, eur: 7260},
	{plate: 'B 101 DMO', driver: 'Gelu Tudor', trips: 4, km: 2060, eur: 5210},
];
const TOTAL = ROWS.reduce((a, r) => a + r.eur, 0);
const AVG = TOTAL / ROWS.length;
const MAX = 12500;
const LOW = ROWS.length - 1;

const eur = (v: number) => `€${Math.round(v).toLocaleString('en-US')}`;
const COLS = [300, 90, 120, 600, 130];
const BAR_W = 520;
export const INC_ROW_H = 50;
// App-space geometry, used by the camera and the cursor in AppTour.
export const INC_GEOM = {cardTop: 72 + 28 + 64 + 20 + 44 + 18, rowsTop: 72 + 28 + 64 + 20 + 44 + 18 + 44};

export const IncasariCamionPage: React.FC = () => {
	const enter = useProgress(0, 10);
	return (
		<div style={{position: 'absolute', inset: 0}}>
			<div style={{padding: '28px 36px', width: OPS_PAGE_W}}>
				<OpsTabs active={2} animate={false} />
				<div style={{display: 'flex', gap: 12, marginTop: 20, alignItems: 'center', height: 44, opacity: enter}}>
					<Chip>
						<Calendar size={16} /> Săptămâna 50 · 07.12 – 13.12.2026
					</Chip>
					<div style={{width: 12}} />
					<Chip>
						<Truck size={16} /> <b>{ROWS.length}</b> camioane
					</Chip>
					<Chip>
						<Wallet size={16} /> <b>{eur(TOTAL)}</b> total
					</Chip>
					<Chip>
						<RouteIcon size={16} /> media flotei <b>{eur(AVG)}</b> / camion
					</Chip>
				</div>
				<div style={{marginTop: 18, background: C.card, borderRadius: 14, border: `1px solid ${C.border}`, position: 'relative', opacity: enter}}>
					<div style={{display: 'flex', height: 44, alignItems: 'center', fontSize: 12, fontWeight: 700, color: C.muted, letterSpacing: '0.04em', borderBottom: `1px solid ${C.border}`}}>
						{['CAMION', 'CURSE', 'KM', 'ÎNCASĂRI SĂPTĂMÂNĂ', '€ / KM'].map((h, i) => (
							<div key={h} style={{width: COLS[i], padding: '0 16px', textAlign: i === 4 ? 'right' : 'left'}}>
								{h}
							</div>
						))}
					</div>
					{ROWS.map((r, i) => (
						<Row key={r.plate} r={r} i={i} />
					))}
					<AvgLine />
				</div>
			</div>
			<Callout />
		</div>
	);
};

const Row: React.FC<{r: (typeof ROWS)[number]; i: number}> = ({r, i}) => {
	const frame = useCurrentFrame();
	const grow = interpolate(frame, [INC_T.bars + i * 3, INC_T.bars + i * 3 + 22], [0, 1], {...clamp, easing: easeInOut});
	const low = i === LOW ? interpolate(frame, [INC_T.low, INC_T.low + 12], [0, 1], {...clamp, easing: easeInOut}) : 0;
	const pulse = low > 0.99 ? interpolate(Math.sin((frame - INC_T.low) / 6), [-1, 1], [0, 1]) : 0;
	const value = r.eur * grow;
	const barColor = i === LOW ? `color-mix(in srgb, ${C.red} ${low * 100}%, ${C.truckTeal})` : C.truckTeal;
	return (
		<div
			style={{
				display: 'flex',
				height: INC_ROW_H,
				alignItems: 'center',
				borderTop: i ? `1px solid ${C.border}` : undefined,
				fontSize: 15,
				background: `rgba(220,38,38,${0.07 * low})`,
				boxShadow: low ? `inset 4px 0 0 ${C.red}` : undefined,
			}}
		>
			<div style={{width: COLS[0], padding: '0 16px', display: 'flex', alignItems: 'center', gap: 12}}>
				<PlateChip plate={r.plate} size={13} />
				<span style={{color: C.muted, fontSize: 13.5}}>{r.driver}</span>
			</div>
			<div style={{width: COLS[1], padding: '0 16px', fontWeight: 600}}>{r.trips}</div>
			<div style={{width: COLS[2], padding: '0 16px', fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 13.5}}>{r.km.toLocaleString('en-US')}</div>
			<div style={{width: COLS[3], padding: '0 16px', display: 'flex', alignItems: 'center', gap: 12}}>
				<div style={{width: BAR_W * (r.eur / MAX) * grow, height: 18, borderRadius: 5, background: barColor, boxShadow: low ? `0 0 0 ${3 * pulse}px ${C.red}33` : undefined}} />
				<span style={{fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: low > 0.5 ? C.red : C.text}}>{eur(value)}</span>
			</div>
			<div style={{width: COLS[4], padding: '0 16px', textAlign: 'right', fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 13.5}}>
				{(r.eur / r.km).toFixed(2)}
			</div>
		</div>
	);
};

const AvgLine: React.FC = () => {
	const p = useProgress(INC_T.avg, 16);
	const x = COLS[0] + COLS[1] + COLS[2] + 16 + BAR_W * (AVG / MAX);
	return (
		<div style={{position: 'absolute', left: x, top: 44, height: (ROWS.length * INC_ROW_H) * p, borderLeft: `2px dashed ${C.amber}`, opacity: p}}>
			<div
				style={{
					position: 'absolute',
					top: -32,
					left: -60,
					width: 120,
					textAlign: 'center',
					fontSize: 12,
					fontWeight: 800,
					color: '#B45309',
					background: '#FEF3C7',
					borderRadius: 6,
					padding: '3px 0',
				}}
			>
				Media {eur(AVG)}
			</div>
		</div>
	);
};

// The lowest earner, and the reason: it keeps going to the service.
const Callout: React.FC = () => {
	const p = useProgress(INC_T.callout, 16);
	const r = ROWS[LOW];
	const below = Math.round((1 - r.eur / AVG) * 100);
	const top = INC_GEOM.rowsTop - 72 + LOW * INC_ROW_H - 120;
	return (
		<div
			style={{
				position: 'absolute',
				left: 1296,
				top,
				width: 340,
				opacity: p,
				translate: `0px ${(1 - p) * 24}px`,
				background: C.card,
				borderRadius: 14,
				border: `2px solid ${C.red}`,
				boxShadow: '0 18px 40px rgba(15,27,45,0.22)',
				padding: '14px 16px',
				zIndex: 5,
			}}
		>
			<div style={{display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 16}}>
				<TrendingDown size={19} color={C.red} /> Cel mai mic venit: {r.plate}
			</div>
			<div style={{fontSize: 13.5, color: C.muted, marginTop: 3}}>
				{eur(r.eur)} · cu {below}% sub media flotei
			</div>
			<div style={{marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14}}>
				{['3 zile în service luna aceasta', 'Verificare frâne depășită', 'Mentenanță în acest an: 7,420 RON'].map((t, i) => {
					const q = interpolate(p, [0.3 + i * 0.2, 0.6 + i * 0.2], [0, 1], clamp);
					return (
						<div key={t} style={{display: 'flex', alignItems: 'center', gap: 8, opacity: q}}>
							<Wrench size={14} color={C.red} /> {t}
						</div>
					);
				})}
			</div>
		</div>
	);
};

const Chip: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div
		style={{
			height: 40,
			padding: '0 14px',
			borderRadius: 10,
			border: `1px solid ${C.border}`,
			background: C.card,
			fontSize: 14.5,
			display: 'flex',
			alignItems: 'center',
			gap: 8,
		}}
	>
		{children}
	</div>
);
