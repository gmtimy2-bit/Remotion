import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {
	Bell,
	Building2,
	CalendarClock,
	ChevronRight,
	CircleCheck,
	Clock,
	Container,
	Disc,
	FileText,
	Fuel,
	History,
	Plus,
	Search,
	TriangleAlert,
	Truck,
	User,
	UserX,
	Wrench,
	Activity,
	Car,
} from 'lucide-react';
import {C} from '../brand';
import {PlateChip, clamp, easeInOut, highlightStyle, useHighlight, useProgress} from './ui';

// Flotă › Camioane › Mentenanță, rebuilt from Timi's screenshot. All data invented.

export const FLOTA_T = {
	platePop: 14, // first plate pops; each next row 5 frames later
	maint: 92, // maintenance warnings pulse
	callout: 104, // "what to do" card for the upcoming service
};

type St = 'over' | 'soon' | 'ok' | 'none';
const ST: Record<St, {label: string; color: string; bg: string; Icon: React.FC<{size?: number}>}> = {
	over: {label: 'Depășită', color: C.red, bg: '#FDE8E8', Icon: TriangleAlert},
	soon: {label: 'În curând', color: '#C2410C', bg: '#FFEDD5', Icon: Clock},
	ok: {label: 'OK', color: C.green, bg: '#DCFCE7', Icon: CircleCheck},
	none: {label: 'Fără istoric', color: C.muted, bg: '#F1F5F9', Icon: History},
};

const ROWS: {plate: string; model: string; km: string; task?: string; st: St; extra?: string; note: string; bar?: number; last?: [string, string]; cost?: string}[] = [
	{plate: 'B 101 DMO', model: 'Volvo FH500 · 2021 · Demo Transport', km: '612,480 km', task: 'Verificare frâne', st: 'over', extra: '+1', note: 'Depășită cu 1.950 km', bar: 1, last: ['Reparat priză remorcă', '14.11.2026'], cost: '7,420.00 RON'},
	{plate: 'B 118 DMO', model: 'MAN TGX 18.510 · 2022 · Demo Transport', km: '398,215 km', task: 'Verificare frâne', st: 'over', note: 'Depășită cu 820 km', bar: 1, last: ['Revizie generală', '30.06.2026'], cost: '3,860.00 RON'},
	{plate: 'B 124 DMO', model: 'Scania R500 · 2022 · Demo Logistic', km: '455,070 km', task: 'Revizie generală', st: 'soon', note: 'peste 5 zile', bar: 0.9, last: ['Schimb ulei și filtre', '21.05.2026'], cost: '1,720.00 RON'},
	{plate: 'B 137 DMO', model: 'Scania R450 · 2021 · Demo Transport', km: '371,904 km', task: 'Verificare frâne', st: 'soon', extra: '+1', note: '3.120 km rămași', bar: 0.82, last: ['Revizie generală', '10.06.2026'], cost: '2,940.00 RON'},
	{plate: 'B 142 DMO', model: 'DAF XF 480 · 2022 · Demo Freight', km: '—', st: 'none', note: 'Nu a fost făcută niciodată'},
	{plate: 'B 156 DMO', model: 'Iveco S-Way · 2023 · Demo Logistic', km: '688,350 km', st: 'none', note: 'Nu a fost făcută niciodată'},
	{plate: 'B 163 DMO', model: 'Volvo FH500 · 2023 · Demo Logistic', km: '702,118 km', st: 'none', note: 'Nu a fost făcută niciodată'},
	{plate: 'B 171 DMO', model: 'MAN TGX 18.470 · 2020 · Demo Logistic', km: '421,960 km', st: 'none', note: 'Nu a fost făcută niciodată'},
	{plate: 'B 189 DMO', model: 'DAF XF 480 · 2022 · Demo Cargo', km: '615,440 km', st: 'none', note: 'Nu a fost făcută niciodată'},
	{plate: 'B 204 DMO', model: 'Scania R460 · 2020 · Demo Cargo', km: '802,775 km', st: 'none', note: 'Nu a fost făcută niciodată'},
	{plate: 'B 216 DMO', model: 'Volvo FH460 · 2024 · Demo Transport', km: '—', task: 'Verificare frâne', st: 'ok', note: 'peste 37 zile', bar: 0.45, last: ['Schimb ulei și filtre', '01.04.2026'], cost: '2,610.00 RON'},
	{plate: 'B 225 DMO', model: 'DAF XF 480 · 2020 · Demo Transport', km: '341,580 km', task: 'Verificare frâne', st: 'ok', note: '21.400 km rămași', bar: 0.3, last: ['Revizie generală', '03.09.2026'], cost: '5,980.00 RON'},
	{plate: 'B 238 DMO', model: 'Volvo FH500 · 2021 · Demo Logistic', km: '498,236 km', task: 'Verificare frâne', st: 'ok', note: '18.050 km rămași', bar: 0.25, last: ['Verificare frâne', '08.09.2026'], cost: '690.00 RON'},
	{plate: 'B 247 DMO', model: 'Scania R500 · 2023 · Demo Transport', km: '256,610 km', task: 'Revizie generală', st: 'ok', note: 'peste 52 zile', bar: 0.2, last: ['Revizie generală', '12.10.2026'], cost: '1,150.00 RON'},
];

export const FLOTA_COLS = [340, 160, 400, 250, 190, 70];
const ROW_H = 54;

export const FlotaMaintPage: React.FC = () => {
	const enter = useProgress(0, 12);
	return (
		<div style={{position: 'absolute', inset: 0, padding: '18px 24px', opacity: enter}}>
			<FlotaHeader sub="Mentenanță" />
			{/* filters */}
			<div style={{display: 'flex', gap: 8, marginTop: 10, alignItems: 'center'}}>
				<div style={{width: 240, height: 34, borderRadius: 9, border: `1px solid ${C.border}`, background: C.card, display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px', color: '#94A3B8', fontSize: 14}}>
					<Search size={15} /> Filtrează...
				</div>
				<Pill>
					<UserX size={14} /> Fără șofer 1
				</Pill>
				<div style={{width: 20}} />
				{[
					['Toate', 14, C.text],
					['OK', 4, C.green],
					['În curând', 2, '#C2410C'],
					['Depășită', 2, C.red],
					['Fără istoric', 6, C.muted],
				].map(([t, n, c]) => (
					<Pill key={t as string} active={t === 'Toate'}>
						<span style={{color: c as string}}>{t}</span> <span style={{opacity: 0.6}}>{n}</span>
					</Pill>
				))}
			</div>

			{/* table */}
			<div style={{marginTop: 12, background: C.card, borderRadius: 12, border: `1px solid ${C.border}`}}>
				<div style={{display: 'flex', height: 38, alignItems: 'center', fontSize: 12, fontWeight: 700, color: C.muted, letterSpacing: '0.04em', borderBottom: `1px solid ${C.border}`}}>
					{['CAMION', 'KILOMETRAJ ACTUAL', 'URMĂTOAREA MENTENANȚĂ', 'ULTIMA LUCRARE', 'COSTURI MENTENANȚĂ (AN)', ''].map((h, i) => (
						<div key={h + i} style={{width: FLOTA_COLS[i], padding: '0 14px', textAlign: i === 4 ? 'right' : 'left'}}>
							{h}
						</div>
					))}
				</div>
				{ROWS.map((r, i) => (
					<MaintRow key={r.plate} r={r} i={i} />
				))}
			</div>
			<Callout />
		</div>
	);
};

/** Flotă top tabs and the Camioane sub-tabs; `sub` is the selected sub-tab. */
export const FlotaHeader: React.FC<{sub: string}> = ({sub}) => (
	<>
			{/* top tabs */}
			<div style={{display: 'flex', gap: 22, fontSize: 15, fontWeight: 600, color: C.muted, height: 36, alignItems: 'center'}}>
				{(
					[
						['Companii', 5, Building2],
						['Camioane', 17, Truck],
						['Remorci', 8, Container],
						['Vehicule', 3, Car],
						['Șoferi', 19, User],
						['Alerte', 9, Bell],
					] as [string, number, React.FC<{size?: number}>][]
				).map(([t, n, I]) => (
					<span
						key={t}
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: 6,
							color: t === 'Camioane' ? C.text : C.muted,
							borderBottom: t === 'Camioane' ? `3px solid ${C.amber}` : '3px solid transparent',
							paddingBottom: 4,
						}}
					>
						<I size={15} /> {t} <span style={{fontSize: 12, color: t === 'Alerte' ? C.red : C.green}}>{n}</span>
					</span>
				))}
			</div>
			{/* sub tabs */}
			<div style={{display: 'flex', gap: 8, marginTop: 10, fontSize: 14}}>
				{(
					[
						['Camioane', Truck],
						['Documente', FileText],
						['Mentenanță', Wrench],
						['Activitate', Activity],
						['Consum', Fuel],
					] as [string, React.FC<{size?: number}>][]
				).map(([t, I]) => (
					<span
						key={t}
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: 6,
							padding: '6px 12px',
							borderRadius: 8,
							background: t === sub ? C.card : 'transparent',
							border: t === sub ? `1px solid ${C.border}` : '1px solid transparent',
							fontWeight: t === sub ? 700 : 500,
							color: t === sub ? C.text : C.muted,
						}}
					>
						<I size={14} /> {t}
						{t === 'Mentenanță' ? (
							<>
								<span style={{color: C.red, fontSize: 12}}>2</span>
								<span style={{color: '#C2410C', fontSize: 12}}>2</span>
							</>
						) : null}
						{t === 'Documente' ? <span style={{color: '#C2410C', fontSize: 12}}>4</span> : null}
					</span>
				))}
			</div>
	</>
);

const MaintRow: React.FC<{r: (typeof ROWS)[number]; i: number}> = ({r, i}) => {
	const frame = useCurrentFrame();
	const h = useHighlight(FLOTA_T.platePop + i * 5, 18);
	const s = ST[r.st];
	const urgent = r.st === 'over' || r.st === 'soon';
	const pulse = urgent ? interpolate(Math.sin((frame - FLOTA_T.maint) / 5), [-1, 1], [0, 1]) * (frame >= FLOTA_T.maint ? 1 : 0) : 0;
	const bar = interpolate(frame, [FLOTA_T.maint - 10, FLOTA_T.maint + 14], [0, r.bar ?? 0], {...clamp, easing: easeInOut});
	return (
		<div style={{display: 'flex', height: ROW_H, alignItems: 'center', borderTop: i ? `1px solid ${C.border}` : undefined, fontSize: 14}}>
			<div style={{width: FLOTA_COLS[0], padding: '0 14px', display: 'flex', alignItems: 'center', gap: 10}}>
				<Truck size={18} color={C.muted} />
				<div>
					<div style={{display: 'inline-block', borderRadius: 6, ...highlightStyle(h), scale: String(1 + 0.18 * h), transformOrigin: 'left center'}}>
						<PlateChip plate={r.plate} size={13} />
					</div>
					<div style={{fontSize: 11.5, color: C.muted, marginTop: 2, whiteSpace: 'nowrap'}}>{r.model}</div>
				</div>
			</div>
			<div style={{width: FLOTA_COLS[1], padding: '0 14px', fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 13}}>{r.km}</div>
			<div style={{width: FLOTA_COLS[2], padding: '0 14px'}}>
				<div style={{display: 'flex', alignItems: 'center', gap: 8}}>
					{r.task ? (
						<>
							<Disc size={15} color={C.muted} />
							<span style={{fontWeight: 600}}>{r.task}</span>
						</>
					) : null}
					<span
						style={{
							display: 'inline-flex',
							alignItems: 'center',
							gap: 4,
							fontSize: 12,
							fontWeight: 700,
							color: s.color,
							background: s.bg,
							borderRadius: 6,
							padding: '2px 7px',
							boxShadow: urgent ? `0 0 0 ${3 * pulse}px ${s.color}33` : undefined,
						}}
					>
						<s.Icon size={12} /> {s.label}
					</span>
					{r.extra ? <span style={{fontSize: 12, color: C.muted, background: '#F1F5F9', borderRadius: 5, padding: '1px 6px'}}>{r.extra}</span> : null}
					{!r.task ? <span style={{fontSize: 13, color: C.muted}}>{r.note}</span> : null}
				</div>
				{r.task ? (
					<>
						<div style={{height: 5, borderRadius: 3, background: '#E5E7EB', marginTop: 5, width: 300}}>
							<div style={{height: 5, borderRadius: 3, width: `${bar * 100}%`, background: r.st === 'over' ? C.red : r.st === 'soon' ? '#D97706' : C.green}} />
						</div>
						<div style={{fontSize: 11.5, color: s.color, marginTop: 2}}>{r.note}</div>
					</>
				) : null}
			</div>
			<div style={{width: FLOTA_COLS[3], padding: '0 14px'}}>
				{r.last ? (
					<>
						<div style={{fontWeight: 600, fontSize: 13.5}}>{r.last[0]}</div>
						<div style={{fontSize: 12, color: C.muted}}>{r.last[1]}</div>
					</>
				) : (
					<span style={{color: C.muted}}>—</span>
				)}
			</div>
			<div style={{width: FLOTA_COLS[4], padding: '0 14px', textAlign: 'right', fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 13}}>{r.cost ?? '—'}</div>
			<div style={{width: FLOTA_COLS[5], padding: '0 14px', display: 'flex', gap: 10, color: C.muted}}>
				<Plus size={16} /> <ChevronRight size={16} />
			</div>
		</div>
	);
};

// "The app tells you before it is due, and what to do."
const Callout: React.FC = () => {
	const p = useProgress(FLOTA_T.callout, 14);
	const rowY = 18 + 36 + 10 + 30 + 10 + 34 + 12 + 38 + ROW_H * 2; // top of row 3 (B 124 DMO)
	const left = 24 + FLOTA_COLS[0] + FLOTA_COLS[1] + 330;
	return (
		<div
			style={{
				position: 'absolute',
				left,
				top: rowY - 6,
				width: 360,
				opacity: p,
				translate: `${(1 - p) * 30}px 0px`,
				background: C.card,
				borderRadius: 14,
				border: `2px solid ${C.amber}`,
				boxShadow: '0 18px 40px rgba(15,27,45,0.22)',
				padding: '14px 16px',
				zIndex: 5,
			}}
		>
			<div style={{display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 16}}>
				<CalendarClock size={18} color="#C2410C" /> Revizie generală peste 5 zile
			</div>
			<div style={{fontSize: 13, color: C.muted, marginTop: 2}}>B 124 DMO · la 460.000 km</div>
			<div style={{marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14}}>
				{['Schimb ulei și filtre', 'Verificare frâne și plăcuțe', 'Verificare anvelope și presiune'].map((t, i) => {
					const q = interpolate(p, [0.3 + i * 0.2, 0.6 + i * 0.2], [0, 1], clamp);
					return (
						<div key={t} style={{display: 'flex', alignItems: 'center', gap: 8, opacity: q}}>
							<Wrench size={14} color={C.truckTeal} /> {t}
						</div>
					);
				})}
			</div>
		</div>
	);
};

const Pill: React.FC<{active?: boolean; children: React.ReactNode}> = ({active, children}) => (
	<div
		style={{
			height: 32,
			padding: '0 12px',
			borderRadius: 9,
			border: `1px solid ${C.border}`,
			background: active ? C.card : 'transparent',
			fontSize: 13.5,
			fontWeight: 600,
			display: 'flex',
			alignItems: 'center',
			gap: 6,
		}}
	>
		{children}
	</div>
);
