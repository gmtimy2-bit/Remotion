import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Bell, Calendar, ChartLine, Fuel, Gauge, Route, Settings2, Truck, TrendingUp, Wallet} from 'lucide-react';
import {C} from '../brand';
import {Card, Delta, Line, clamp, easeInOut, highlightStyle, series, useHighlight, useProgress} from './ui';

// Dashboard, rebuilt from Timi's screenshot. All numbers and names are invented.

export const DASH_T = {
	kpiPop: 14, // first KPI card pops; each next one 7 frames later
	charts: 66,
	activity: 112,
};

const KPIS: {
	label: string;
	value: string;
	unit?: string;
	Icon: React.FC<{size?: number}>;
	sub: string;
	delta?: string;
	bad?: boolean;
	dark?: boolean;
	kind: 'spark' | 'area' | 'split' | 'progress' | 'chips';
	color?: string;
}[] = [
	{label: 'Venituri', value: '684,915', unit: '€', Icon: Wallet, sub: 'Medie 742 €/cursă', delta: '+6,2%', dark: true, kind: 'spark', color: '#9FE3D6'},
	{label: 'Combustibil', value: '221,470', unit: '€', Icon: Fuel, sub: '32,3% din venituri', delta: '+1,9%', bad: true, kind: 'spark', color: '#E58A2B'},
	{label: 'Profit', value: '463,445', unit: '€', Icon: TrendingUp, sub: 'Marjă 67,7%', delta: '+8,1%', kind: 'area', color: '#6D5BD0'},
	{label: 'Curse', value: '923', Icon: Route, sub: 'Medie 10,3 / zi', delta: '+5,4%', kind: 'spark', color: '#2E9E4F'},
	{label: 'Kilometri GPS', value: '402,118', unit: 'km', Icon: Gauge, sub: 'Medie 23.650 km / camion', delta: '+3,1%', kind: 'spark', color: '#D9468F'},
	{label: 'Venit / km', value: '1.70', unit: '€/km', Icon: ChartLine, sub: 'Combustibil 0,55 · net 1,15 €/km', delta: '+2,4%', kind: 'split'},
	{label: 'Utilizare flotă', value: '81', unit: '%', Icon: Truck, sub: 'În medie 13,8 din 17 camioane lucrează zilnic', kind: 'progress'},
	{label: 'De verificat', value: '9', Icon: Bell, sub: 'Elemente care necesită atenție', kind: 'chips'},
];

const DISPATCHERS = [
	{name: 'Radu Ene', actions: 38, last: 'acum 2 min', seed: 'a', active: true},
	{name: 'Bianca Toma', actions: 24, last: 'acum 6 min', seed: 'b', active: true},
	{name: 'Cosmin Iliescu', actions: 17, last: 'acum 14 min', seed: 'c', active: true},
	{name: 'Daria Moldovan', actions: 31, last: 'acum 1 min', seed: 'd', active: true},
	{name: 'Victor Pană', actions: 0, last: 'ieri, 18:40', seed: 'e', active: false},
];
const HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18];

export const DashboardPage: React.FC = () => {
	const frame = useCurrentFrame();
	const enter = useProgress(0, 12);
	const charts = useProgress(DASH_T.charts, 30);
	const actHi = interpolate(frame, [DASH_T.activity, DASH_T.activity + 10], [0, 1], {...clamp, easing: easeInOut});
	return (
		<div style={{position: 'absolute', inset: 0, padding: '18px 24px', opacity: enter}}>
			{/* toolbar */}
			<div style={{display: 'flex', alignItems: 'center', gap: 8, height: 40}}>
				{['7 zile', '30 zile', '90 zile'].map((t) => (
					<div
						key={t}
						style={{
							padding: '7px 14px',
							borderRadius: 9,
							fontSize: 14,
							fontWeight: 700,
							background: t === '90 zile' ? '#1E2632' : C.card,
							color: t === '90 zile' ? '#fff' : C.text,
							border: `1px solid ${C.border}`,
						}}
					>
						{t}
					</div>
				))}
				<div style={{padding: '7px 14px', borderRadius: 9, fontSize: 14, border: `1px solid ${C.border}`, background: C.card, display: 'flex', gap: 6, alignItems: 'center'}}>
					<Calendar size={15} /> Perioadă
				</div>
				<div style={{flex: 1}} />
				<div style={{padding: '7px 14px', borderRadius: 9, fontSize: 14, border: `1px solid ${C.border}`, background: C.card, display: 'flex', gap: 6, alignItems: 'center'}}>
					<Settings2 size={15} /> Personalizează
				</div>
			</div>

			{/* KPI grid */}
			<div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 14}}>
				{KPIS.map((k, i) => (
					<Kpi key={k.label} k={k} i={i} />
				))}
			</div>

			{/* charts */}
			<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 14}}>
				<Card style={{padding: '16px 20px', height: 262}}>
					<ChartHead title="Venituri zilnice" sub="Ultimele 90 zile, comparat cu perioada anterioară" legend={[['Venituri', '#0E9384'], ['Perioada anterioară', '#94A3B8'], ['Combustibil', '#E58A2B']]} />
					<div style={{marginTop: 14, position: 'relative', height: 170}}>
						<div style={{position: 'absolute', inset: 0}}>
							<Line data={series('prev', 90, 9, 3)} w={720} h={170} color="#94A3B8" draw={charts} dashed width={1.5} min={0} max={16} />
						</div>
						<div style={{position: 'absolute', inset: 0}}>
							<Line data={series('rev', 90, 10, 3.5, 0.01)} w={720} h={170} color="#0E9384" draw={charts} fill="rgba(14,147,132,0.10)" width={2} min={0} max={16} />
						</div>
						<div style={{position: 'absolute', inset: 0}}>
							<Line data={series('fuel', 90, 3.2, 1.1)} w={720} h={170} color="#E58A2B" draw={charts} width={2} min={0} max={16} />
						</div>
					</div>
				</Card>
				<Card style={{padding: '16px 20px', height: 262}}>
					<ChartHead title="Venituri vs. combustibil · 12 luni" sub="Total 12 luni: 2.184.300 € venituri · 1.468.900 € profit (67,2%)" legend={[['Venituri', '#0E9384'], ['Combustibil', '#E58A2B'], ['Profit', '#6D5BD0']]} />
					<Bars draw={charts} />
				</Card>
			</div>

			{/* dispatcher activity */}
			<Card
				style={{
					marginTop: 14,
					padding: '14px 20px',
					height: 296,
					boxShadow: `0 0 0 ${4 * actHi}px rgba(242,165,22,${0.9 * actHi})`,
				}}
			>
				<div style={{display: 'flex', alignItems: 'center'}}>
					<div>
						<div style={{fontWeight: 800, fontSize: 18}}>Activitate dispeceri</div>
						<div style={{fontSize: 13, color: C.muted}}>
							Ultimele 9 ore · <b style={{color: C.green}}>{frame >= DASH_T.activity + 8 ? '4' : '0'} din 5 activi acum</b>
						</div>
					</div>
					<div style={{flex: 1}} />
					<div style={{display: 'flex', gap: 4, background: '#F1F5F9', borderRadius: 8, padding: 3, fontSize: 12, fontWeight: 700}}>
						{['6h', '9h', '12h', '24h'].map((t) => (
							<span key={t} style={{padding: '3px 8px', borderRadius: 6, background: t === '9h' ? '#fff' : 'transparent'}}>
								{t}
							</span>
						))}
					</div>
				</div>
				<div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 12}}>
					{DISPATCHERS.map((d, i) => (
						<Dispatcher key={d.name} d={d} delay={DASH_T.activity + 6 + i * 5} />
					))}
				</div>
			</Card>
		</div>
	);
};

const Kpi: React.FC<{k: (typeof KPIS)[number]; i: number}> = ({k, i}) => {
	const start = DASH_T.kpiPop + i * 7;
	const h = useHighlight(start, 22);
	const draw = useProgress(start - 4, 26);
	const muted = k.dark ? 'rgba(255,255,255,0.7)' : C.muted;
	return (
		<Card dark={k.dark} style={{padding: '14px 18px', height: 128, ...highlightStyle(h)}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: muted, fontWeight: 600}}>
				<k.Icon size={14} /> {k.label}
			</div>
			<div style={{fontSize: 30, fontWeight: 800, letterSpacing: '-0.02em', marginTop: 2}}>
				{k.value} <span style={{fontSize: 15, fontWeight: 600, color: muted}}>{k.unit}</span>
			</div>
			<div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: muted, marginTop: 2}}>
				{k.delta ? <Delta v={k.delta} bad={k.bad} /> : null}
				<span style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{k.sub}</span>
			</div>
			<div style={{marginTop: 8}}>
				{k.kind === 'spark' ? <Line data={series(k.label, 40, 5, 1.5)} w={340} h={26} color={k.color!} draw={draw} width={2} /> : null}
				{k.kind === 'area' ? (
					<Line data={series(k.label, 30, 2, 0.15, 0.12)} w={340} h={26} color={k.color!} draw={draw} fill="rgba(109,91,208,0.12)" width={2} />
				) : null}
				{k.kind === 'split' ? (
					<div style={{display: 'flex', height: 7, borderRadius: 4, overflow: 'hidden', width: `${draw * 100}%`, marginTop: 10}}>
						<div style={{flex: 0.32, background: '#E58A2B'}} />
						<div style={{flex: 0.68, background: '#6D5BD0'}} />
					</div>
				) : null}
				{k.kind === 'progress' ? (
					<div>
						<div style={{height: 7, borderRadius: 4, background: '#E5E7EB'}}>
							<div style={{height: 7, borderRadius: 4, background: '#4F5BD5', width: `${81 * draw}%`}} />
						</div>
					</div>
				) : null}
				{k.kind === 'chips' ? (
					<div style={{display: 'flex', gap: 6, flexWrap: 'wrap', opacity: draw}}>
						{['4 doc.', '2 fără cursă', '2 revizii', '1 concediu'].map((c) => (
							<span key={c} style={{background: '#FFF4E5', color: '#B45309', fontSize: 11.5, fontWeight: 700, borderRadius: 5, padding: '2px 6px'}}>
								{c}
							</span>
						))}
					</div>
				) : null}
			</div>
		</Card>
	);
};

const ChartHead: React.FC<{title: string; sub: string; legend: [string, string][]}> = ({title, sub, legend}) => (
	<div style={{display: 'flex', alignItems: 'flex-start'}}>
		<div>
			<div style={{fontWeight: 800, fontSize: 17}}>{title}</div>
			<div style={{fontSize: 12.5, color: C.muted}}>{sub}</div>
		</div>
		<div style={{flex: 1}} />
		<div style={{display: 'flex', gap: 12, fontSize: 12, color: C.muted}}>
			{legend.map(([l, c]) => (
				<span key={l} style={{display: 'flex', alignItems: 'center', gap: 5}}>
					<span style={{width: 14, height: 3, background: c, borderRadius: 2}} /> {l}
				</span>
			))}
		</div>
	</div>
);

const Bars: React.FC<{draw: number}> = ({draw}) => {
	const months = ['dec', 'ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov'];
	const rev = [0, 0, 1.1, 2.2, 2.4, 2.6, 2.3, 2.7, 2.6, 2.5, 2.9, 2.0];
	const fuel = [0, 0, 0.35, 0.7, 0.75, 0.8, 0.72, 0.85, 0.82, 0.8, 0.9, 0.6];
	const H = 160;
	return (
		<div style={{marginTop: 14, display: 'flex', alignItems: 'flex-end', gap: 14, height: H + 22}}>
			{months.map((m, i) => {
				const g = interpolate(draw, [i * 0.04, 0.55 + i * 0.04], [0, 1], {...clamp, easing: easeInOut});
				return (
					<div key={m} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
						<div style={{display: 'flex', alignItems: 'flex-end', gap: 3, height: H}}>
							<div style={{width: 16, height: (rev[i] / 3) * H * g, background: '#0E9384', borderRadius: '3px 3px 0 0'}} />
							<div style={{width: 12, height: (fuel[i] / 3) * H * g, background: '#E58A2B', borderRadius: '3px 3px 0 0'}} />
						</div>
						<div style={{fontSize: 11, color: C.muted, marginTop: 4}}>{m}</div>
					</div>
				);
			})}
		</div>
	);
};

const Dispatcher: React.FC<{d: (typeof DISPATCHERS)[number]; delay: number}> = ({d, delay}) => {
	const frame = useCurrentFrame();
	const fill = interpolate(frame, [delay, delay + 30], [0, 1], {...clamp, easing: easeInOut});
	const levels = HOURS.map((_, i) => {
		if (!d.active) return 0;
		const r = Math.sin(i * 1.3 + d.seed.charCodeAt(0)) * 0.5 + 0.5;
		return r * (0.4 + d.actions / 60);
	});
	return (
		<div style={{border: `1px solid ${C.border}`, borderRadius: 12, padding: '10px 12px', background: '#FBFCFE'}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 6}}>
				<div style={{width: 8, height: 8, borderRadius: 4, background: d.active && fill > 0.2 ? C.green : '#CBD5E1'}} />
				<div style={{fontWeight: 700, fontSize: 14}}>{d.name}</div>
				<div style={{flex: 1}} />
				{!d.active ? <span style={{fontSize: 11, color: C.red, background: '#FDE8E8', borderRadius: 5, padding: '1px 6px', fontWeight: 700}}>Inactiv</span> : null}
			</div>
			<div style={{fontSize: 12, color: C.muted, marginTop: 2}}>
				<b style={{color: C.text}}>{Math.round(d.actions * fill)} acțiuni salvate</b> · Ultima acțiune {d.last}
			</div>
			<div style={{display: 'flex', gap: 4, marginTop: 8}}>
				{levels.map((lv, i) => {
					const on = interpolate(fill, [i / 12, i / 12 + 0.3], [0, 1], clamp);
					return <div key={i} style={{flex: 1, height: 22, borderRadius: 4, background: `rgba(14,147,132,${0.08 + 0.85 * Math.min(1, lv) * on})`}} />;
				})}
			</div>
			<div style={{display: 'flex', gap: 4, marginTop: 3}}>
				{HOURS.map((h) => (
					<div key={h} style={{flex: 1, fontSize: 10, color: C.muted, textAlign: 'center'}}>
						{h}
					</div>
				))}
			</div>
		</div>
	);
};
