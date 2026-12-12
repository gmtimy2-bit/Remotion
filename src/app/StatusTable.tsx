import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FileText, Search, Settings, ZoomIn, ZoomOut} from 'lucide-react';
import {C} from '../brand';

// Status camioane, rebuilt from Timi's screenshot. All data is invented.

type Status = 'full' | 'next' | 'transit' | 'home';
const STATUS: Record<Status, {label: string; bg: string; fg: string}> = {
	full: {label: 'DISPO - FULL', bg: '#B42323', fg: '#FFFFFF'},
	next: {label: 'DISPO - URMEAZĂ', bg: '#D9B400', fg: '#3A2E00'},
	transit: {label: 'În tranzit', bg: '#5DB55A', fg: '#0E2A0D'},
	home: {label: 'ACASĂ', bg: '#5B6CDD', fg: '#FFFFFF'},
};

type Row = {
	plate: string;
	stopped?: string;
	trailer?: string;
	load?: [string, string?];
	unload?: [string, string?];
	status: Status;
	statusNote?: string;
	platform?: string;
	/** tachograph: hours driven today out of 9 */
	driven?: number;
	details?: string;
	drivers: string[];
};

export const STATUS_ROWS: Row[] = [
	{plate: 'B 101 DMO', stopped: 'Oprit de 9h 40m (din 11.12.2026 21:10)', status: 'full', details: 'Pauză zilnică', drivers: ['ANDREI POPESCU', 'Mihai Ionel Dobre']},
	{plate: 'B 118 DMO', trailer: 'B 51 RDM', status: 'full', details: 'Revizie în 1.200 km', drivers: ['Fără șoferi']},
	{plate: 'B 124 DMO', stopped: 'Oprit de 2h 05m (din 12.12.2026 04:45)', status: 'full', drivers: ['CRISTIAN LAZĂR']},
	{plate: 'B 137 DMO', stopped: 'Oprit de 20m (din 06:30)', unload: ['DMC2'], status: 'full', drivers: ['VLAD NEAGU']},
	{plate: 'B 142 DMO', status: 'full', statusNote: '15:55', unload: ['DMD7'], drivers: ['SORIN PETCU']},
	{plate: 'B 156 DMO', trailer: 'B 63 RDM', status: 'full', drivers: ['FLORIN STAN', 'Radu Toma']},
	{plate: 'B 163 DMO', stopped: 'Oprit de 3h 12m (din 12.12.2026 03:38)', status: 'next', statusNote: '18:00', unload: ['DME3'], drivers: ['GEORGE MARIN', 'Dan Pop']},
	{plate: 'B 171 DMO', trailer: 'B 72 RDM', status: 'next', unload: ['DMA1'], drivers: ['ADRIAN ILIE']},
	{plate: 'B 189 DMO', status: 'next', drivers: ['COSTEL VLAD']},
	{plate: 'B 204 DMO', trailer: 'B 80 RDM', load: ['DMA1', '12.12.2026 02:20'], unload: ['DMB4', '12.12.2026 19:30'], status: 'transit', driven: 3.4, drivers: ['IONUȚ BARBU']},
	{plate: 'B 216 DMO', load: ['DMC2'], unload: ['DMF1', '13.12.2026 12:00'], status: 'transit', driven: 6.1, drivers: ['MARIUS DINU']},
	{plate: 'B 225 DMO', load: ['DMB4'], unload: ['DMD7'], status: 'transit', platform: 'DEMO LOGISTICS', driven: 8.2, drivers: ['PAUL CRISTEA']},
	{plate: 'B 238 DMO', load: ['DME3'], unload: ['DMG6 - DMA1', '13.12.2026 08:00'], status: 'transit', driven: 1.5, drivers: ['LUCIAN NISTOR']},
	{plate: 'B 247 DMO', load: ['DMH2'], unload: ['DMK5', '13.12.2026 07:30'], status: 'transit', driven: 4.8, drivers: ['EMIL RADU']},
	{plate: 'B 259 DMO', load: ['DMD7'], unload: ['DMA1', '13.12.2026 16:00'], status: 'transit', platform: 'DEMO LOGISTICS', driven: 7.0, drivers: ['TUDOR MATEI']},
	{plate: 'B 263 DMO', load: ['DMB4', '05.12.2026 18:10'], unload: ['DMB4'], status: 'home', platform: 'PARTENER DEMO', drivers: []},
	{plate: 'B 278 DMO', stopped: 'Oprit de 34h 22m (din 10.12.2026 20:28)', status: 'home', drivers: ['OVIDIU SANDU']},
	{plate: 'B 284 DMO', stopped: 'Oprit de 3h 19m (din 12.12.2026 03:31)', status: 'home', drivers: ['BOGDAN CIOBANU']},
];

const COLS = [
	{key: 'Camion', w: 250},
	{key: 'Remorcă', w: 140},
	{key: 'Încărcare', w: 170},
	{key: 'Descărcare', w: 190},
	{key: 'Status', w: 190},
	{key: 'Platformă', w: 170},
	{key: 'Detalii', w: 270},
	{key: 'Șoferi', w: 0},
];

const ROW_H = 47;

export const StatusTablePage: React.FC = () => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<div style={{position: 'absolute', inset: 0, padding: '14px 14px 0'}}>
			{/* toolbar */}
			<div style={{display: 'flex', alignItems: 'center', gap: 10, height: 46}}>
				<div
					style={{
						width: 300,
						height: 38,
						borderRadius: 10,
						background: C.card,
						border: `1px solid ${C.border}`,
						display: 'flex',
						alignItems: 'center',
						gap: 8,
						padding: '0 12px',
						color: C.muted,
						fontSize: 15,
					}}
				>
					<Search size={16} /> Filtrează...
				</div>
				<div style={{flex: 1}} />
				<ToolBtn>
					<ZoomOut size={16} />
				</ToolBtn>
				<ToolBtn>
					<ZoomIn size={16} />
				</ToolBtn>
				<ToolBtn>
					<FileText size={16} /> Notițe (1)
				</ToolBtn>
				<ToolBtn>
					<Settings size={16} /> Setări
				</ToolBtn>
			</div>
			<div style={{marginTop: 8, borderRadius: 10, overflow: 'hidden', border: `1px solid ${C.border}`, background: C.card}}>
				<div style={{display: 'flex', background: '#1E2632', color: '#fff', height: 40, alignItems: 'center', fontSize: 15, fontWeight: 700}}>
					{COLS.map((c) => (
						<div key={c.key} style={{width: c.w || undefined, flex: c.w ? undefined : 1, padding: '0 12px'}}>
							{c.key} <span style={{opacity: 0.5}}>↑</span>
						</div>
					))}
				</div>
				{STATUS_ROWS.map((r, i) => {
					const p = spring({frame: frame - 2 - i * 1.2, fps, config: {damping: 18, stiffness: 200}});
					const s = STATUS[r.status];
					return (
						<div
							key={r.plate}
							style={{
								display: 'flex',
								height: ROW_H,
								borderTop: `1px solid ${C.border}`,
								background: i % 2 ? '#F8FAFC' : '#FFFFFF',
								fontSize: 14,
								opacity: p,
								translate: `${(1 - p) * 40}px 0px`,
							}}
						>
							<Cell w={COLS[0].w}>
								<div style={{fontWeight: 700, fontSize: 15}}>{r.plate}</div>
								{r.stopped ? <div style={{fontSize: 11.5, color: C.muted}}>{r.stopped}</div> : null}
							</Cell>
							<Cell w={COLS[1].w}>{r.trailer ?? ''}</Cell>
							<Cell w={COLS[2].w}>
								{r.load ? (
									<>
										<div>{r.load[0]}</div>
										{r.load[1] ? <div style={{fontSize: 12.5}}>{r.load[1]}</div> : null}
									</>
								) : null}
							</Cell>
							<Cell w={COLS[3].w}>
								{r.unload ? (
									<>
										<div>{r.unload[0]}</div>
										{r.unload[1] ? <div style={{fontSize: 12.5}}>{r.unload[1]}</div> : null}
									</>
								) : null}
							</Cell>
							<div
								style={{
									width: COLS[4].w,
									background: s.bg,
									color: s.fg,
									padding: '4px 12px',
									fontWeight: 600,
									fontSize: 14,
								}}
							>
								{s.label}
								{r.statusNote ? <div>{r.statusNote}</div> : null}
							</div>
							<Cell w={COLS[5].w}>{r.platform ?? ''}</Cell>
							<Cell w={COLS[6].w}>
								{r.driven !== undefined ? <Tacho driven={r.driven} delay={10 + i * 1.2} /> : (
									<span style={{color: C.muted}}>{r.details ?? ''}</span>
								)}
							</Cell>
							<Cell w={0}>
								{r.drivers.map((d) => (
									<div key={d} style={{fontSize: 13.5}}>
										{d}
									</div>
								))}
							</Cell>
						</div>
					);
				})}
			</div>
		</div>
	);
};

const Cell: React.FC<{w: number; children: React.ReactNode}> = ({w, children}) => (
	<div style={{width: w || undefined, flex: w ? undefined : 1, padding: '4px 12px', overflow: 'hidden', whiteSpace: 'nowrap'}}>{children}</div>
);

// Tachograph: hours driven today out of the 9 h daily limit (placeholder
// until Timi sends the real tachograph view).
const Tacho: React.FC<{driven: number; delay: number}> = ({driven, delay}) => {
	const frame = useCurrentFrame();
	const g = interpolate(frame, [delay, delay + 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const left = 9 - driven;
	const color = left < 1.5 ? C.red : left < 3 ? C.orange : C.green;
	const h = (x: number) => `${Math.floor(x)}h ${String(Math.round((x % 1) * 60)).padStart(2, '0')}m`;
	return (
		<div>
			<div style={{fontSize: 12.5, color: C.muted}}>
				Tahograf: <b style={{color}}>{h(left)} rămase</b>
			</div>
			<div style={{height: 6, borderRadius: 3, background: '#E5E7EB', marginTop: 4, width: 220}}>
				<div style={{height: 6, borderRadius: 3, background: color, width: `${(driven / 9) * 100 * g}%`}} />
			</div>
		</div>
	);
};

const ToolBtn: React.FC<{children: React.ReactNode}> = ({children}) => (
	<div
		style={{
			height: 36,
			padding: '0 12px',
			borderRadius: 9,
			background: C.card,
			border: `1px solid ${C.border}`,
			display: 'flex',
			alignItems: 'center',
			gap: 6,
			fontSize: 14,
			fontWeight: 600,
		}}
	>
		{children}
	</div>
);
